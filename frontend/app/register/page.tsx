"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Truck, Package } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/schemas";
import { api, errorMessage } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { AuthBrandPanel } from "@/components/auth-brand-panel";

export default function RegisterPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"Sender" | "Driver">("Sender");

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", full_name: "", role: "Sender" },
  });

  async function onSubmit(values: RegisterInput) {
    setSubmitting(true);
    try {
      await api.post("/auth/register", values);
      toast.success("Account created. Please sign in.");
      if (values.role === "Driver") {
        router.push(`/verify-otp?email=${encodeURIComponent(values.email)}`);
      } else {
        router.push("/login");
      }
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthBrandPanel />

      <section className="flex items-center justify-center bg-card p-6 sm:p-12">
        <div className="w-full max-w-md">
          <h2 className="font-display text-3xl font-bold tracking-tight">Create an account</h2>
          <p className="mt-2 text-muted-foreground">Start sending or delivering in minutes.</p>

          {/* Role segmented toggle — Stitch-style */}
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            <RoleToggle
              active={role === "Sender"}
              icon={<Package className="h-4 w-4" />}
              label="I'm a Sender"
              onClick={() => { setRole("Sender"); form.setValue("role", "Sender"); }}
            />
            <RoleToggle
              active={role === "Driver"}
              icon={<Truck className="h-4 w-4" />}
              label="I'm a Driver"
              onClick={() => { setRole("Driver"); form.setValue("role", "Driver"); }}
            />
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name</Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="full_name" autoComplete="name" className="pl-10" {...form.register("full_name")} />
              </div>
              {form.formState.errors.full_name && (
                <p className="text-xs text-destructive">{form.formState.errors.full_name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="email" type="email" autoComplete="email" className="pl-10" {...form.register("email")} />
              </div>
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="pl-10 pr-10"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-2 text-xs text-muted-foreground">
              <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input text-primary focus:ring-primary" />
              <span>
                I agree to SendIT&apos;s{" "}
                <Link href="#" className="font-semibold text-primary hover:underline">Terms of Service</Link>{" "}
                and{" "}
                <Link href="#" className="font-semibold text-primary hover:underline">Privacy Policy</Link>.
              </span>
            </label>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting && <Spinner size="sm" className="text-primary-foreground" />}
              {submitting ? "Creating account…" : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            {/* Visual-only OAuth divider — backend has no OAuth yet */}
            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t" /></div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
                <span className="bg-card px-2 text-muted-foreground">Or sign up with</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" disabled>
                <span className="font-bold text-blue-600">G</span> Google
              </Button>
              <Button type="button" variant="outline" disabled>
                <span className="font-bold text-blue-700">f</span> Facebook
              </Button>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}

function RoleToggle({
  active, icon, label, onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition-all",
        active
          ? "bg-card text-primary shadow-sm"
          : "text-muted-foreground hover:bg-card/50 hover:text-foreground",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
