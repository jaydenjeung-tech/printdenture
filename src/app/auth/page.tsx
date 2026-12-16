"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  createClient,
  getClientUser,
  isSupabaseConfigured,
  SUPABASE_SETUP_MESSAGE,
} from "@/lib/supabase";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import {
  AuthAlert,
  AuthField,
  AuthModeToggle,
  AuthPanelAside,
  AuthSelect,
  AuthSubmitButton,
} from "@/components/marketing/auth-ui";
import { isPracticeProfileComplete } from "@/lib/profile-requirements";
import { accountStatusMessage, type AccountStatus } from "@/lib/account-status";
import { DESIGN_PARTNER_ROLE } from "@/lib/partner-auth";

type Mode = "login" | "signup";

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY",
  "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND",
  "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

function getPostAuthPath(next: string | null, role?: string | null) {
  if (next?.startsWith("/") && !next.startsWith("//")) return next;
  if (role === DESIGN_PARTNER_ROLE) return "/partner";
  return "/dashboard";
}

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const initialMode: Mode = searchParams.get("mode") === "signup" ? "signup" : "login";
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [practiceName, setPracticeName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [forgot, setForgot] = useState(false);
  const configured = isSupabaseConfigured();

  const switchMode = (next: Mode) => {
    setMode(next);
    setForgot(false);
    setError("");
    setSuccess("");
  };

  useEffect(() => {
    const status = searchParams.get("status");
    if (status === "pending") {
      setError("Your practice registration is pending admin approval.");
    } else if (status === "rejected") {
      setError("Your practice registration was not approved. Contact info@printdenture.com for assistance.");
    }
  }, [searchParams]);

  useEffect(() => {
    if (searchParams.get("mode") === "signup") {
      setMode("signup");
    }
  }, [searchParams]);

  useEffect(() => {
    if (!configured) {
      setCheckingSession(false);
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setCheckingSession(false);
      return;
    }
    void (async () => {
      const { user } = await getClientUser(supabase);
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        router.refresh();
        router.replace(getPostAuthPath(nextParam, profile?.role));
        return;
      }
      setCheckingSession(false);
    })();
  }, [configured, nextParam, router, searchParams]);

  async function handleForgotPassword() {
    if (!configured) {
      setError(SUPABASE_SETUP_MESSAGE);
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError(SUPABASE_SETUP_MESSAGE);
      return;
    }
    setError("");
    setSuccess("");
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSuccess(
      "If an account uses this email, a reset link is on its way. Open it on this device to choose a new password."
    );
  }

  async function handleSubmit() {
    if (!configured) {
      setError(SUPABASE_SETUP_MESSAGE);
      return;
    }
    setError("");
    setSuccess("");
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setError(SUPABASE_SETUP_MESSAGE);
      setLoading(false);
      return;
    }

    if (mode === "login") {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        setError(signInError.message);
      } else {
        const { user } = await getClientUser(supabase);
        let profileRole: string | null | undefined;
        if (user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("account_status, role, is_admin")
            .eq("id", user.id)
            .single();

          profileRole = profile?.role;
          const status = profile?.account_status as AccountStatus | undefined;
          const isAdmin = profile?.role === "admin" || profile?.is_admin;
          const isPartner = profile?.role === DESIGN_PARTNER_ROLE;
          const blockMessage = !isAdmin && !isPartner ? accountStatusMessage(status ?? "approved") : null;

          if (blockMessage) {
            await supabase.auth.signOut();
            setError(blockMessage);
            setLoading(false);
            return;
          }
        }
        router.refresh();
        router.push(getPostAuthPath(nextParam, profileRole));
      }
    } else {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // The Supabase project is shared with PrintCrown, whose Site URL is the default.
          // Always send confirmation links back to this site.
          emailRedirectTo: `${window.location.origin}/auth${
            nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""
          }`,
        },
      });
      if (signUpError) {
        setError(signUpError.message);
      } else if (data.user) {
        if (
          !isPracticeProfileComplete({
            practice_name: practiceName,
            phone,
            address,
            city,
            state,
            zip,
          })
        ) {
          setError("Practice name, phone, and full address are required to sign up.");
          setLoading(false);
          return;
        }
        await supabase.from("profiles").insert({
          id: data.user.id,
          first_name: firstName,
          last_name: lastName,
          practice_name: practiceName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          zip: zip.trim(),
          account_status: "approved",
        });
        if (data.session) {
          router.refresh();
          router.push(getPostAuthPath(nextParam));
        } else {
          setSuccess("Account created. Check your email to confirm, then sign in to start submitting cases.");
        }
      }
    }
    setLoading(false);
  }

  const signupIncomplete =
    mode === "signup" &&
    (!firstName ||
      !lastName ||
      !isPracticeProfileComplete({
        practice_name: practiceName,
        phone,
        address,
        city,
        state,
        zip,
      }));

  const submitDisabled = loading || !email || !password || !configured || signupIncomplete;

  return (
    <div className="pt-[4.25rem] min-h-[calc(100vh-4.25rem)] grid lg:grid-cols-2">
      <AuthPanelAside />

      <div className="flex items-center justify-center px-6 py-12 lg:py-16 bg-[var(--pd-bg)]">
        {checkingSession ? (
          <p className="text-[14px] text-[var(--pd-muted)]">Checking session…</p>
        ) : (
          <div className="w-full max-w-md">
            <div className="lg:hidden mb-8 pb-8 border-b border-[var(--pd-border)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)] mb-2">
                Provider portal
              </p>
              <h1 className="text-[1.5rem] font-semibold text-[var(--pd-navy)] tracking-[-0.02em]">
                {forgot ? "Reset your password" : mode === "login" ? "Provider login" : "Register your practice"}
              </h1>
            </div>

            <AuthModeToggle
              mode={mode}
              onLogin={() => switchMode("login")}
              onSignup={() => switchMode("signup")}
            />

            <div className="hidden lg:block mb-6">
              <h2 className="text-[1.5rem] font-semibold text-[var(--pd-navy)] tracking-[-0.02em] mb-2">
                {forgot
                  ? "Reset your password"
                  : mode === "login"
                    ? "Sign in to your account"
                    : "Register your practice"}
              </h2>
              <p className="text-[14px] text-[var(--pd-slate)] leading-relaxed">
                {forgot
                  ? "Enter the email you registered with. We email you a link to choose a new password."
                  : mode === "login"
                    ? "Access your dashboard to manage cases and track workflow status."
                    : "Create your practice account to submit cases and track orders."}
              </p>
            </div>

            {mode === "signup" && (
              <div className="mb-6 border border-[#9FE1CB] bg-[#E1F5EE]/50 px-4 py-3 text-[13px] leading-relaxed text-[var(--pd-teal-dark)]">
                <p className="font-semibold">First full denture 50% off, JB Tray and POP Bow included</p>
                <p className="mt-1">
                  After you register, open New case and choose Full denture to request the free kit. The discount
                  applies at checkout automatically.
                </p>
              </div>
            )}

            {!configured && (
              <div className="mb-6">
                <AuthAlert variant="warning">
                  <p className="font-medium mb-1">Auth not configured yet</p>
                  <p>{SUPABASE_SETUP_MESSAGE}</p>
                </AuthAlert>
              </div>
            )}

            {forgot ? (
              <div className="space-y-4">
                <AuthField
                  label="Email"
                  id="resetEmail"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="doctor@practice.com"
                  onKeyDown={(e) => e.key === "Enter" && email.trim() && !loading && handleForgotPassword()}
                />
                {error && <AuthAlert variant="error">{error}</AuthAlert>}
                {success && <AuthAlert variant="success">{success}</AuthAlert>}
                <AuthSubmitButton
                  loading={loading}
                  disabled={!email.trim() || !configured}
                  onClick={handleForgotPassword}
                >
                  Email me a reset link
                </AuthSubmitButton>
                <p className="text-center text-[14px] text-[var(--pd-muted)] pt-2">
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="text-[var(--pd-teal-dark)] hover:underline font-medium"
                  >
                    Back to sign in
                  </button>
                </p>
              </div>
            ) : (
            <>
            <div className="space-y-4">
              {mode === "signup" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <AuthField
                      label="First name *"
                      id="firstName"
                      value={firstName}
                      onChange={setFirstName}
                      placeholder="John"
                    />
                    <AuthField
                      label="Last name *"
                      id="lastName"
                      value={lastName}
                      onChange={setLastName}
                      placeholder="Smith"
                    />
                  </div>
                  <AuthField
                    label="Practice name *"
                    id="practiceName"
                    value={practiceName}
                    onChange={setPracticeName}
                    placeholder="Smith Family Dentistry"
                  />
                  <AuthField
                    label="Phone *"
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={setPhone}
                    placeholder="(555) 000-0000"
                  />
                  <AuthField
                    label="Street address *"
                    id="address"
                    value={address}
                    onChange={setAddress}
                    placeholder="123 Main St"
                  />
                  <div className="grid grid-cols-[1fr_5rem_5rem] gap-3">
                    <AuthField
                      label="City *"
                      id="city"
                      value={city}
                      onChange={setCity}
                      placeholder="Los Angeles"
                    />
                    <AuthSelect
                      label="State *"
                      id="state"
                      value={state}
                      onChange={setState}
                      options={[{ value: "", label: "—" }, ...US_STATES.map((s) => ({ value: s, label: s }))]}
                    />
                    <AuthField
                      label="ZIP *"
                      id="zip"
                      value={zip}
                      onChange={setZip}
                      placeholder="90001"
                    />
                  </div>
                </>
              )}

              <AuthField
                label="Email"
                id="email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="doctor@practice.com"
                onKeyDown={(e) => e.key === "Enter" && !submitDisabled && handleSubmit()}
              />
              <AuthField
                label="Password"
                id="password"
                type="password"
                value={password}
                onChange={setPassword}
                placeholder="••••••••"
                onKeyDown={(e) => e.key === "Enter" && !submitDisabled && handleSubmit()}
              />

              {error && <AuthAlert variant="error">{error}</AuthAlert>}
              {success && <AuthAlert variant="success">{success}</AuthAlert>}

              <AuthSubmitButton loading={loading} disabled={!!submitDisabled} onClick={handleSubmit}>
                {mode === "login" ? "Sign in" : "Submit registration"}
              </AuthSubmitButton>
              {mode === "login" && (
                <p className="text-right text-[13px]">
                  <button
                    type="button"
                    onClick={() => {
                      setForgot(true);
                      setError("");
                      setSuccess("");
                    }}
                    className="text-[var(--pd-teal-dark)] hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                </p>
              )}
            </div>

            {mode === "login" && (
              <p className="text-center text-[14px] text-[var(--pd-muted)] mt-6">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="text-[var(--pd-teal-dark)] hover:underline font-medium"
                >
                  Register your practice
                </button>
              </p>
            )}

            {mode === "signup" && (
              <p className="text-center text-[14px] text-[var(--pd-muted)] mt-6">
                Already registered?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="text-[var(--pd-teal-dark)] hover:underline font-medium"
                >
                  Sign in
                </button>
              </p>
            )}
            </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <MarketingShell>
          <div className="min-h-[60vh] flex items-center justify-center">
            <p className="text-[14px] text-[var(--pd-muted)]">Loading…</p>
          </div>
        </MarketingShell>
      }
    >
      <MarketingShell>
        <AuthContent />
      </MarketingShell>
    </Suspense>
  );
}
