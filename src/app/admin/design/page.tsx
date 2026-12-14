"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createAppClient } from "@/lib/supabase";
import { verifyAdminAccess } from "@/lib/admin-auth";
import { formatCaseNumberHash } from "@/lib/case-number";
import { parseDesignOrder } from "@/lib/design-order";
import {
  orderQualifiesForDesignOutsourceFromOrder,
  resolveOrderProductCategory,
} from "@/lib/design-outsource";
import { AdminDesignOutsourceStatusBadge } from "@/components/admin/admin-design-outsource-panel";

type Row = {
  id: string;
  case_number: number | null;
  product_name: string;
  product_id: string | null;
  paid_at: string | null;
  order_type: string | null;
  design_outsource_status: "sent" | "completed" | null;
  design_order: unknown;
};

export default function AdminDesignPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const access = await verifyAdminAccess();
      if (cancelled) return;
      if (!access.ok) {
        router.push(access.reason === "unauthenticated" ? "/auth" : "/dashboard");
        return;
      }
      const supabase = createAppClient();
      const withOrder = await supabase
        .from("orders")
        .select("id, case_number, product_name, product_id, paid_at, order_type, design_outsource_status, design_order")
        .order("created_at", { ascending: false })
        .limit(400);
      const ordersResult = withOrder.error
        ? await supabase
            .from("orders")
            .select("id, case_number, product_name, product_id, paid_at, order_type, design_outsource_status")
            .order("created_at", { ascending: false })
            .limit(400)
        : withOrder;
      const { data: products } = await supabase.from("products").select("id, category");
      if (cancelled) return;
      const categoryById: Record<string, string> = {};
      for (const product of products ?? []) categoryById[product.id] = product.category;
      setCategories(categoryById);
      setRows(
        (ordersResult.data ?? []).map((row) => ({
          design_order: null,
          ...row,
        })),
      );
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const designCases = rows.filter((row) => {
    if (row.order_type === "equipment" || !row.paid_at) return false;
    if (row.design_outsource_status) return true;
    const category = resolveOrderProductCategory(
      row.product_id ? categories[row.product_id] : null,
      row.product_name
    );
    return orderQualifiesForDesignOutsourceFromOrder({
      productCategory: category,
      product_name: row.product_name,
    });
  });

  const needsOrder = designCases.filter(
    (row) => !row.design_outsource_status && !parseDesignOrder(row.design_order)
  );
  const withDesigner = designCases.filter((row) => row.design_outsource_status === "sent");
  const returned = designCases.filter((row) => row.design_outsource_status === "completed");

  if (loading) {
    return <p className="text-[14px] text-[var(--pd-muted)]">Loading design cases…</p>;
  }

  return (
    <div className="max-w-6xl w-full space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)] mb-2">
          Design
        </p>
        <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold text-[var(--pd-navy)] tracking-[-0.03em]">
          Design outsource
        </h1>
        <p className="text-[14px] text-[var(--pd-slate)] mt-2 max-w-2xl leading-relaxed">
          Fill the design work order on the case, then assign it to the partner. The designer works in PrintDenture.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <LaneCount label="Needs a work order" count={needsOrder.length} />
        <LaneCount label="With the designer" count={withDesigner.length} />
        <LaneCount label="Design returned" count={returned.length} />
      </div>

      <Lane title="Needs a work order" rows={needsOrder} empty="Every paid denture case has a design work order." />
      <Lane title="With the designer" rows={withDesigner} empty="Nothing is out for design." />
      <Lane title="Design returned" rows={returned} empty="No finished designs yet." />
    </div>
  );
}

function LaneCount({ label, count }: { label: string; count: number }) {
  return (
    <div className="border border-[var(--pd-border)] bg-white p-4">
      <p className="text-3xl font-semibold text-[var(--pd-navy)]">{count}</p>
      <p className="text-[13px] text-[var(--pd-slate)] mt-1">{label}</p>
    </div>
  );
}

function Lane({ title, rows, empty }: { title: string; rows: Row[]; empty: string }) {
  return (
    <section className="space-y-2">
      <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-muted)]">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-[13px] text-[var(--pd-muted)] border border-dashed border-[var(--pd-border)] px-3 py-3">{empty}</p>
      ) : (
        <ul className="border border-[var(--pd-border)] bg-white divide-y divide-[var(--pd-border)]">
          {rows.map((row) => {
            const order = parseDesignOrder(row.design_order);
            return (
              <li key={row.id}>
                <Link href={`/admin/orders/${row.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--pd-surface)]">
                  <div className="min-w-0">
                    <p className="text-[12px] font-mono text-[var(--pd-muted)]">
                      {formatCaseNumberHash(row.case_number, row.id)}
                    </p>
                    <p className="font-medium text-[var(--pd-navy)] truncate">{row.product_name}</p>
                    {order && (
                      <p className="text-[12px] text-[var(--pd-slate)] mt-0.5">
                        {order.serviceType} · {order.jaw} · {order.shadeLetter === "Bleach" ? `Bleach ${order.shadeNumber}` : `${order.shadeLetter}${order.shadeNumber}`}
                      </p>
                    )}
                  </div>
                  <AdminDesignOutsourceStatusBadge status={row.design_outsource_status} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
