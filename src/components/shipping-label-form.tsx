"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { LAB_SHIP_TO, SHIPPING_LABEL } from "@/lib/shipping";

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA",
  "HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
];

interface FormData {
  contactName: string;
  practiceName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

const EMPTY: FormData = {
  contactName: "",
  practiceName: "",
  phone: "",
  address: "",
  city: "",
  state: "CA",
  zip: "",
};

const inputClass =
  "w-full h-11 rounded-lg border border-[var(--pd-border)] bg-white px-3 text-sm text-[var(--pd-navy)] outline-none focus:border-[var(--pd-navy)]";

export type LabelCase = {
  id: string;
  caseLabel: string;
  productName: string;
};

export default function ShippingLabelForm({
  cases,
  initialOrderId,
}: {
  cases: LabelCase[];
  initialOrderId: string | null;
}) {
  const [orderId, setOrderId] = useState<string>(
    initialOrderId && cases.some((c) => c.id === initialOrderId) ? initialOrderId : cases[0]?.id ?? ""
  );
  const [caseLabel, setCaseLabel] = useState("");
  const [form, setForm] = useState<FormData>(EMPTY);
  const [prefilled, setPrefilled] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [labelBase64, setLabelBase64] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    void (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("first_name, last_name, dentist_name, practice_name, phone, address, city, state, zip")
        .eq("id", user.id)
        .single();
      if (!profile) return;
      const contact =
        profile.dentist_name ||
        [profile.first_name, profile.last_name].filter(Boolean).join(" ");
      setForm({
        contactName: contact || "",
        practiceName: profile.practice_name || "",
        phone: profile.phone || "",
        address: profile.address || "",
        city: profile.city || "",
        state: (profile.state || "CA").slice(0, 2).toUpperCase(),
        zip: profile.zip || "",
      });
      setPrefilled(true);
    })();
  }, []);

  const update = (field: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  async function handleSubmit() {
    if (!form.contactName || !form.phone || !form.address || !form.city || !form.zip) {
      setErrorMsg("Please fill in all required fields.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/ups/label", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, orderId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Label generation failed.");
      setTrackingNumber(data.trackingNumber || "");
      setCaseLabel(data.caseLabel || "");
      setLabelBase64(data.labelBase64 || "");
      setStatus("success");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  function handlePrint() {
    if (!labelBase64) return;
    const byteChars = atob(labelBase64);
    const byteArr = new Uint8Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) byteArr[i] = byteChars.charCodeAt(i);
    const blob = new Blob([byteArr], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `PrintDenture-label-${trackingNumber || "label"}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  if (status === "success") {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-6">
        <h2 className="text-2xl font-semibold text-[var(--pd-navy)] mb-2">Label ready</h2>
        <p className="text-sm text-[var(--pd-slate)] mb-6">
          {SHIPPING_LABEL} label is ready. Print it and attach it to the case box.
        </p>
        {caseLabel && (
          <p className="text-sm text-[var(--pd-navy)] mb-4">
            Case <span className="font-mono font-semibold">{caseLabel}</span> is printed on the label.
          </p>
        )}
        {trackingNumber && (
          <div className="border border-[var(--pd-border)] bg-white rounded-xl px-5 py-4 mb-6">
            <p className="text-xs text-[var(--pd-muted)] mb-1">Tracking number</p>
            <p className="text-lg font-mono font-semibold text-[var(--pd-navy)]">{trackingNumber}</p>
          </div>
        )}
        <button
          type="button"
          onClick={handlePrint}
          className="w-full h-12 rounded-xl bg-[var(--pd-teal)] text-white text-sm font-semibold hover:bg-[var(--pd-teal-dark)]"
        >
          Download label (PDF)
        </button>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setTrackingNumber("");
            setLabelBase64("");
            setCaseLabel("");
          }}
          className="mt-4 text-sm font-medium text-[var(--pd-teal-dark)] hover:underline"
        >
          Generate another label
        </button>
      </div>
    );
  }

  return (
    <section className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--pd-muted)] mb-4">Case</h2>
        <select className={inputClass} value={orderId} onChange={(e) => setOrderId(e.target.value)}>
          {cases.map((c) => (
            <option key={c.id} value={c.id}>
              {c.caseLabel} · {c.productName}
            </option>
          ))}
          <option value="">Not for a specific case</option>
        </select>
        <p className="text-xs text-[var(--pd-muted)] mt-2">
          The case number prints on the label so the lab can match the box. The patient name is never printed.
        </p>
      </div>

      {prefilled && (
        <p className="mb-6 text-sm text-[var(--pd-teal-dark)] bg-[#E7F6F1] border border-[#B7E4D4] rounded-xl px-4 py-3">
          Practice information is filled in from your account. Change anything that does not match the pickup address.
        </p>
      )}

      <div className="mb-8 rounded-xl border border-[var(--pd-border)] bg-white px-5 py-4">
        <p className="text-sm font-semibold text-[var(--pd-navy)]">Shipping to {LAB_SHIP_TO.name}</p>
        <p className="text-xs text-[var(--pd-muted)] mt-1">
          {LAB_SHIP_TO.address}, {LAB_SHIP_TO.city}, {LAB_SHIP_TO.state} {LAB_SHIP_TO.zip}
        </p>
        <p className="text-xs text-[var(--pd-slate)] mt-2">{SHIPPING_LABEL} · billed to the lab</p>
      </div>

      <div className="mb-8">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--pd-muted)] mb-4">
          Practice
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="sm:col-span-2 block text-sm">
            <span className="font-medium text-[var(--pd-navy)]">Practice name</span>
            <input className={`${inputClass} mt-1.5`} value={form.practiceName} onChange={(e) => update("practiceName", e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-[var(--pd-navy)]">Contact name *</span>
            <input className={`${inputClass} mt-1.5`} value={form.contactName} onChange={(e) => update("contactName", e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-[var(--pd-navy)]">Phone *</span>
            <input className={`${inputClass} mt-1.5`} type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </label>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--pd-muted)] mb-4">
          Pickup address
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="sm:col-span-2 block text-sm">
            <span className="font-medium text-[var(--pd-navy)]">Street address *</span>
            <input className={`${inputClass} mt-1.5`} value={form.address} onChange={(e) => update("address", e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-[var(--pd-navy)]">City *</span>
            <input className={`${inputClass} mt-1.5`} value={form.city} onChange={(e) => update("city", e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="font-medium text-[var(--pd-navy)]">State</span>
              <select className={`${inputClass} mt-1.5`} value={form.state} onChange={(e) => update("state", e.target.value)}>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-[var(--pd-navy)]">ZIP *</span>
              <input className={`${inputClass} mt-1.5`} maxLength={10} value={form.zip} onChange={(e) => update("zip", e.target.value)} />
            </label>
          </div>
        </div>
      </div>

      {status === "error" && errorMsg && (
        <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{errorMsg}</p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={status === "loading"}
        className="w-full h-12 rounded-xl bg-[var(--pd-teal)] text-white text-sm font-semibold hover:bg-[var(--pd-teal-dark)] disabled:opacity-60"
      >
        {status === "loading" ? "Generating label..." : "Generate shipping label"}
      </button>
    </section>
  );
}
