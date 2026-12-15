import { NextRequest, NextResponse } from "next/server";
import { requireAdminServiceClient } from "@/lib/admin-api-auth";
import { DESIGN_DELIVERABLE_EXTENSIONS, parseDesignDeliverables } from "@/lib/design-deliverables";

const MAX_BYTES = 500 * 1024 * 1024;

/** Lab staff add design files (STL, or screenshots/PDF for the practice preview) to a case. */
export async function POST(req: NextRequest) {
  const auth = await requireAdminServiceClient();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }
  const orderId = String(formData.get("orderId") ?? "").trim();
  const file = formData.get("file");
  if (!orderId || !(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File must be under 500MB" }, { status: 400 });
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (!ext || !DESIGN_DELIVERABLE_EXTENSIONS.includes(ext)) {
    return NextResponse.json(
      { error: `Allowed formats: ${DESIGN_DELIVERABLE_EXTENSIONS.join(", ").toUpperCase()}` },
      { status: 400 }
    );
  }

  const { data: order } = await auth.service
    .from("orders")
    .select("id, user_id, design_deliverables")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return NextResponse.json({ error: "Case not found" }, { status: 404 });

  const storagePath = `${order.user_id}/${orderId}/design/${auth.userId}/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await auth.service.storage
    .from("stl-files")
    .upload(storagePath, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  const deliverable = {
    path: storagePath,
    fileName: file.name,
    uploadedAt: new Date().toISOString(),
    uploadedBy: auth.userId,
  };
  const { error } = await auth.service
    .from("orders")
    .update({
      design_deliverables: [...parseDesignDeliverables(order.design_deliverables), deliverable],
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await auth.service.from("order_messages").insert({
    order_id: orderId,
    sender_id: auth.userId,
    sender_role: "admin",
    message: `Design file uploaded by lab: ${file.name}`,
    is_internal: true,
  });
  return NextResponse.json({ ok: true, deliverable });
}
