"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import { otpSchema, type OtpInput } from "@/lib/schemas";
import { api, errorMessage } from "@/lib/api";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AuthBrandPanel } from "@/components/auth-brand-panel";
import { cn } from "@/lib/utils";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 120;

function VerifyOtpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") ?? "";

  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const form = useForm<OtpInput>({
    resolver: zodResolver(otpSchema),
    defaultValues: { email, otp_code: "" },
  });

  // Resend countdown.
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  // Auto-focus the first box on mount.
  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  // Mirror digit state into the hidden form value.
  useEffect(() => {
    form.setValue("otp_code", digits.join(""));
  }, [digits, form]);

  async function sendOtp() {
    setSending(true);
    try {
      await api.post("/auth/request-otp", { email });
      toast.success("OTP requested. Check the backend terminal for your 6-digit code.");
      setSecondsLeft(RESEND_SECONDS);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  async function onSubmit(values: OtpInput) {
    setVerifying(true);
    try {
      await api.post("/auth/verify-otp", values);
      toast.success("Account verified — please sign in.");
      router.push("/login");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setVerifying(false);
    }
  }

  function setDigit(i: number, v: string) {
    const next = v.replace(/\D/g, "").slice(0, 1);
    setDigits((d) => {
      const out = [...d];
      out[i] = next;
      return out;
    });
    if (next && i < OTP_LENGTH - 1) inputsRef.current[i + 1]?.focus();
  }

  function onKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      inputsRef.current[i - 1]?.focus();
    }
  }

  function onPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((ch, idx) => { next[idx] = ch; });
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthBrandPanel />

      <section className="flex items-center justify-center bg-card p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <button
            type="button"
            onClick={() => router.push("/register")}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Change number
          </button>

          <h2 className="mt-6 font-display text-3xl font-bold tracking-tight">Verify identity</h2>
          <p className="mt-2 text-muted-foreground">
            We sent a 6-digit code to{" "}
            <span className="font-semibold text-foreground">{email || "your email"}</span>.
          </p>

          {/* Dev-only hint: backend prints OTP to stdout */}
          <div className="mt-6 rounded-lg border border-accent/30 bg-accent/5 p-3 text-xs text-accent">
            <strong>Dev mode:</strong> the OTP is printed to the FastAPI terminal.
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
            <div className="space-y-2">
              <Label>6-digit code</Label>
              <div className="flex justify-between gap-2" onPaste={onPaste}>
                {digits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => { inputsRef.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={d}
                    onChange={(e) => setDigit(i, e.target.value)}
                    onKeyDown={(e) => onKey(i, e)}
                    className={cn(
                      "h-14 w-12 rounded-lg border-2 bg-card text-center font-display text-xl font-bold transition-all",
                      "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
                      d ? "border-primary" : "border-border",
                    )}
                  />
                ))}
              </div>
              <input type="hidden" {...form.register("otp_code")} />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={verifying || digits.join("").length !== OTP_LENGTH}
            >
              {verifying && <Spinner size="sm" className="text-primary-foreground" />}
              {verifying ? "Verifying…" : "Verify"}
            </Button>

            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              {secondsLeft > 0 ? (
                <span>
                  Resend code in{" "}
                  <span className="font-semibold text-primary">
                    {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:
                    {String(secondsLeft % 60).padStart(2, "0")}
                  </span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={sending}
                  className="font-semibold text-primary hover:underline"
                >
                  {sending ? "Sending…" : "Resend code"}
                </button>
              )}
            </div>
          </form>

          {/* Footer trust line */}
          <div className="mt-8 flex items-center justify-center gap-3 border-t pt-6 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Secure encryption</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1"><Truck className="h-3.5 w-3.5" /> Driver portal</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center gap-2 text-muted-foreground">
          <Spinner /> Loading…
        </div>
      }
    >
      <VerifyOtpForm />
    </Suspense>
  );
}
