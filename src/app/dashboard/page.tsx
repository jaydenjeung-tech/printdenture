"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createAppClient } from "@/lib/supabase";
import { loadOrderDraft, clearOrderDraft, formatDraftSavedAt } from "@/lib/order-draft";
import { formatCaseNumber } from "@/lib/case-number";
import { isPracticeProfileComplete } from "@/lib/profile-requirements";
import WorkflowReadinessCard from "@/components/workflow-readiness-card";
import CompleteProfileModal, { type CompleteProfile } from "@/components/complete-profile-modal";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { scopeOrdersForSite } from "@/lib/orders/site-scope";
import { deriveDesignReview, type DesignReviewState } from "@/lib/design-review";
import {
  DashboardDraftBanner,
  DashboardEmptyState,
  DashboardFilters,
  DashboardHeader,
  DashboardLoadingState,
  DashboardOrderCard,
  DashboardPracticeCard,
  practicePatientName,
  DashboardProfileModal,
  DashboardStatGrid,
  STATUS_STEPS,
  type DashboardOrder,
  type DashboardProfile,
} from "@/components/marketing/dashboard-ui";

function DashboardContent() {
  const router = useRouter();
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [profile, setProfile] = useState<DashboardProfile | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [needsPracticeProfile, setNeedsPracticeProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "amount" | "status">("newest");
  const [statusFilter, setStatusFilter] = useState<"all" | "inprogress" | "shipped" | "delivered">("all");
  const [orderDraft, setOrderDraft] = useState<{ productName: string; savedAt: string; step: number } | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<"ordered" | "cancelled" | null>(null);
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setReviewOrderId(params.get("review"));
    if (params.get("ordered") === "true") {
      clearOrderDraft();
      setOrderDraft(null);
      setCheckoutNotice("ordered");
    } else if (params.get("payment") === "cancelled") {
      setCheckoutNotice("cancelled");
    }
  }, []);

  useEffect(() => {
    const draft = loadOrderDraft();
    if (draft?.productId && draft.step >= 2) {
      setOrderDraft({
        productName: `Step ${draft.step} saved`,
        savedAt: draft.savedAt,
        step: draft.step,
      });
    }
  }, []);

  useEffect(() => {
    async function load() {
      const supabase = createAppClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth");
        return;
      }
      setUserId(user.id);
      const [{ data: profileData }, { data: ordersData }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      ]);
      if (profileData) setProfile(profileData);
      setNeedsPracticeProfile(!isPracticeProfileComplete(profileData));
      const scoped = await scopeOrdersForSite(supabase, ordersData ?? []);
      const ids = scoped.map((order) => order.id);
      const { data: tryInNotes } = ids.length
        ? await supabase
            .from("order_messages")
            .select("order_id, message, created_at, sender_role")
            .in("order_id", ids)
            .eq("is_internal", false)
            .order("created_at", { ascending: false })
        : { data: [] };
      const decided = new Map<string, "accepted" | "change">();
      for (const note of tryInNotes ?? []) {
        if (decided.has(note.order_id)) continue;
        if (note.message.startsWith("Try-in accepted")) decided.set(note.order_id, "accepted");
        else if (note.message.startsWith("Try-in needs a design change")) decided.set(note.order_id, "change");
      }
      const notesByOrder = new Map<string, { message: string; created_at: string; sender_role: string | null }[]>();
      for (const note of tryInNotes ?? []) {
        const list = notesByOrder.get(note.order_id) ?? [];
        list.push(note);
        notesByOrder.set(note.order_id, list);
      }
      setOrders(
        scoped.map((order) => ({
          ...order,
          try_in_decision: order.try_in_decision ?? decided.get(order.id) ?? null,
          design_review: deriveDesignReview(notesByOrder.get(order.id) ?? []),
        })),
      );
      setLoading(false);
    }
    void load();
  }, [router]);

  function handleReorder(order: DashboardOrder) {
    router.push(`/order?reorder=${order.id}`);
  }

  function handleTryIn(orderId: string, decision: "accepted" | "change") {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, try_in_decision: decision } : order)));
  }

  function handleDesignReview(orderId: string, state: DesignReviewState) {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, design_review: state } : order)));
  }

  function handlePracticeProfileComplete(updated: CompleteProfile) {
    setProfile(updated as DashboardProfile);
    setNeedsPracticeProfile(false);
  }

  if (loading) {
    return (
      <MarketingShell>
        <DashboardLoadingState />
      </MarketingShell>
    );
  }

  const nonRemakeOrders = orders.filter((o) => !o.is_remake && o.order_type !== "equipment");
  const inProgressOrders = orders.filter((o) => ["received", "printing", "qc"].includes(o.status) && !o.is_remake);
  const shippedOrders = orders.filter((o) => ["shipped", "delivered"].includes(o.status));
  const reviewsWaiting = orders.filter((o) => o.design_review?.status === "pending");

  const filteredOrders = orders
    .filter((o) => {
      if (statusFilter === "inprogress" && !["received", "printing", "qc"].includes(o.status)) return false;
      if (statusFilter === "shipped" && o.status !== "shipped") return false;
      if (statusFilter === "delivered" && o.status !== "delivered") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const caseNum = formatCaseNumber(o.case_number) ?? "";
        const teeth = o.tooth_numbers?.map((n) => `#${n}`).join(" ") || "";
        const patient = practicePatientName(o).toLowerCase();
        if (
          !caseNum.includes(q) &&
          !patient.includes(q) &&
          !o.id.toLowerCase().includes(q) &&
          !o.product_name.toLowerCase().includes(q) &&
          !teeth.includes(q) &&
          !(o.shade?.toLowerCase().includes(q))
        )
          return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortBy === "amount") return b.total_price - a.total_price;
      if (sortBy === "status") return STATUS_STEPS.indexOf(b.status) - STATUS_STEPS.indexOf(a.status);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <MarketingShell>
      {needsPracticeProfile && userId && (
        <CompleteProfileModal
          profile={profile as CompleteProfile | null}
          userId={userId}
          onComplete={handlePracticeProfileComplete}
        />
      )}
      {showProfileModal && profile && (
        <DashboardProfileModal
          profile={profile}
          onClose={() => setShowProfileModal(false)}
          onSave={(updated) => setProfile(updated)}
        />
      )}

      <DashboardHeader
        profile={profile}
        caseCount={nonRemakeOrders.length}
        onEditProfile={() => setShowProfileModal(true)}
      />

      <div className="max-w-4xl mx-auto px-6 lg:px-10 py-10 pb-16">
        {checkoutNotice === "ordered" && (
          <div className="mb-6 border border-[#9FE1CB] bg-[#E1F5EE] px-5 py-4" role="status">
            <p className="text-[15px] font-semibold text-[var(--pd-teal-dark)]">Payment received. Your case is with the lab.</p>
            <p className="text-[13px] text-[var(--pd-teal-dark)] mt-1 leading-relaxed">
              A confirmation email is on its way. The case shows as Received below within a minute, and you can follow
              design, try-in, and shipping here.
            </p>
          </div>
        )}
        {checkoutNotice === "cancelled" && (
          <div className="mb-6 border border-amber-200 bg-amber-50 px-5 py-4" role="status">
            <p className="text-[15px] font-semibold text-amber-950">Payment not completed</p>
            <p className="text-[13px] text-amber-950/90 mt-1 leading-relaxed">
              Your case, files, and Rx are saved. Press Complete payment on the case below when you are ready.
            </p>
          </div>
        )}
        {reviewsWaiting.length > 0 && (
          <div className="mb-6 border border-amber-300 bg-amber-50 px-5 py-4" role="status">
            <p className="text-[15px] font-semibold text-amber-950">
              Design review needed on {reviewsWaiting.length} case{reviewsWaiting.length === 1 ? "" : "s"}
            </p>
            <p className="text-[13px] text-amber-950/90 mt-1 leading-relaxed">
              Open the case below to see the design, then approve it or request changes. Changes before printing are
              included. With no reply in 24 hours the design is approved automatically and goes to print.
            </p>
          </div>
        )}
        {orderDraft && (
          <DashboardDraftBanner step={orderDraft.step} savedAt={formatDraftSavedAt(orderDraft.savedAt)} />
        )}

        {orders.length > 0 && (
          <DashboardStatGrid
            stats={[
              { label: "Total cases", value: nonRemakeOrders.length },
              { label: "In progress", value: inProgressOrders.length },
              { label: "Shipped", value: shippedOrders.length },
            ]}
          />
        )}

        {profile && userId && (
          <WorkflowReadinessCard
            userId={userId}
            firstCaseEligible={!orders.some((o) => !!o.paid_at && !o.is_remake && o.order_type !== "equipment")}
            profile={{
              jb_tray_status: profile.jb_tray_status,
              jb_fork_status: profile.jb_fork_status,
              jb_tray_trained: profile.jb_tray_trained,
              jb_fork_trained: profile.jb_fork_trained,
            }}
            onUpdate={(patch) => setProfile((prev) => (prev ? { ...prev, ...patch } : prev))}
          />
        )}

        {profile?.practice_name && (
          <DashboardPracticeCard profile={profile} onEdit={() => setShowProfileModal(true)} />
        )}

        {orders.length > 0 && (
          <DashboardFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onClearSearch={() => setSearchQuery("")}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        )}

        {orders.length === 0 ? (
          <DashboardEmptyState kitReady={profile?.jb_tray_status === "have" && !!profile?.jb_tray_trained} />
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[var(--pd-border-strong)] bg-white">
            <p className="text-[14px] text-[var(--pd-slate)]">No cases match your search.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
              className="text-[13px] text-[var(--pd-teal-dark)] hover:underline mt-2"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <DashboardOrderCard
                key={order.id}
                order={order}
                onReorder={handleReorder}
                onTryIn={handleTryIn}
                onDesignReview={handleDesignReview}
                onDeleted={(id) => setOrders((prev) => prev.filter((o) => o.id !== id))}
                openReview={order.id === reviewOrderId}
              />
            ))}
          </div>
        )}
      </div>
    </MarketingShell>
  );
}

export default function DashboardPage() {
  return <DashboardContent />;
}
