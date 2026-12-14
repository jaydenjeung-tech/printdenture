import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const INFO_ADDRESS = "info@printdenture.com";
const FORWARD_TO = "haesung@idocdentallab.com";

function mailbox(value: string): string {
  const wrapped = value.match(/<([^>]+)>/);
  return (wrapped?.[1] ?? value).trim().toLowerCase();
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  if (!apiKey || !webhookSecret) {
    return NextResponse.json({ error: "Email is not configured" }, { status: 500 });
  }

  const payload = await req.text();
  const id = req.headers.get("svix-id");
  const timestamp = req.headers.get("svix-timestamp");
  const signature = req.headers.get("svix-signature");
  if (!id || !timestamp || !signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const resend = new Resend(apiKey);
  let event;
  try {
    event = resend.webhooks.verify({
      payload,
      headers: { id, timestamp, signature },
      webhookSecret,
    });
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "email.received") {
    return NextResponse.json({ ok: true });
  }

  const recipients = [...event.data.to, ...event.data.cc, ...event.data.bcc].map(mailbox);
  if (!recipients.includes(INFO_ADDRESS)) {
    return NextResponse.json({ ok: true });
  }

  const forwarded = await resend.emails.receiving.forward({
    emailId: event.data.email_id,
    to: FORWARD_TO,
    from: `PrintDenture <${INFO_ADDRESS}>`,
  });

  if (forwarded.error) {
    console.error("Inbound forward error:", forwarded.error);
    return NextResponse.json({ error: forwarded.error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
