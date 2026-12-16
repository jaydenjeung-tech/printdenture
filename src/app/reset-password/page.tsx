"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, SUPABASE_SETUP_MESSAGE } from "@/lib/supabase";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import {
  AuthAlert,
  AuthField,
  AuthPanelAside,
  AuthSubmitButton,
} from "@/components/marketing/auth-ui";

const MIN_PASSWORD_LENGTH = 8;

type LinkState = "checking" | "ready" | "invalid";

function linkErrorFromUrl(): string | null {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  return (
    query.get("error_description") ||
    hash.get("error_description") ||
    query.get("error") ||
    hash.get("error")
  );
}

function ResetPasswordContent() {
  const router = useRouter();
  const [linkState, setLinkState] = useState<LinkState>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    const urlError = linkErrorFromUrl();
    if (!supabase || urlError) {
      const message = supabase ? urlError!.replace(/\+/g, " ") : SUPABASE_SETUP_MESSAGE;
      void Promise.resolve().then(() => {
        setError(message);
        setLinkState("invalid");
      });
      return;
    }

    let settled = false;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (settled) return;
      if (session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        settled = true;
        setLinkState("ready");
      }
    });

    // The browser client exchanges the reset link's code for a session on load.
    // Give it a moment, then decide whether the link worked.
    const timer = window.setTimeout(async () => {
      if (settled) return;
      const { data } = await supabase.auth.getSession();
      settled = true;
      setLinkState(data.session ? "ready" : "invalid");
    }, 2500);

    return () => {
      window.clearTimeout(timer);
      listener.subscription.unsubscribe();
    };
  }, []);

  const tooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirm.length > 0 && password !== confirm;
  const canSave = password.length >= MIN_PASSWORD_LENGTH && password === confirm && !loading;

  async function handleSave() {
    const supabase = createClient();
    if (!supabase || !canSave) return;
    setError("");
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setDone(true);
    window.setTimeout(() => {
      router.refresh();
      router.push("/dashboard");
    }, 1500);
  }

  return (
    <div className="pt-[4.25rem] min-h-[calc(100vh-4.25rem)] grid lg:grid-cols-2">
      <AuthPanelAside />
      <div className="flex items-center justify-center px-6 py-12 lg:py-16 bg-[var(--pd-bg)]">
        <div className="w-full max-w-md">
          <h1 className="text-[1.5rem] font-semibold text-[var(--pd-navy)] tracking-[-0.02em] mb-2">
            Choose a new password
          </h1>

          {linkState === "checking" && (
            <p className="text-[14px] text-[var(--pd-muted)] mt-4">Checking your reset link…</p>
          )}

          {linkState === "invalid" && (
            <div className="space-y-4 mt-4">
              <AuthAlert variant="error">
                <p className="font-medium mb-1">This reset link did not work</p>
                <p>
                  {error ||
                    "It may have expired or been opened on a different device or browser. Request a new link and open it on the same device."}
                </p>
              </AuthAlert>
              <Link
                href="/auth"
                className="inline-flex w-full h-11 items-center justify-center bg-[var(--pd-teal)] hover:bg-[var(--pd-teal-dark)] text-white text-[14px] font-medium"
              >
                Back to sign in
              </Link>
            </div>
          )}

          {linkState === "ready" && (
            <div className="space-y-4 mt-6">
              {done ? (
                <AuthAlert variant="success">Password updated. Taking you to your dashboard…</AuthAlert>
              ) : (
                <>
                  <AuthField
                    label={`New password (at least ${MIN_PASSWORD_LENGTH} characters)`}
                    id="newPassword"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    placeholder="••••••••"
                  />
                  <AuthField
                    label="Confirm new password"
                    id="confirmPassword"
                    type="password"
                    value={confirm}
                    onChange={setConfirm}
                    placeholder="••••••••"
                    onKeyDown={(e) => e.key === "Enter" && canSave && handleSave()}
                  />
                  {tooShort && (
                    <p className="text-[13px] text-[var(--pd-muted)]">
                      Use at least {MIN_PASSWORD_LENGTH} characters.
                    </p>
                  )}
                  {mismatch && <p className="text-[13px] text-red-700">The two passwords do not match.</p>}
                  {error && <AuthAlert variant="error">{error}</AuthAlert>}
                  <AuthSubmitButton loading={loading} disabled={!canSave} onClick={handleSave}>
                    Save new password
                  </AuthSubmitButton>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <MarketingShell>
      <ResetPasswordContent />
    </MarketingShell>
  );
}
