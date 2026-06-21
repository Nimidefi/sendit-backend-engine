import { Truck, ShieldCheck, MapPin } from "lucide-react";

/**
 * Split-screen left panel shared by /login, /register, /verify-otp.
 * Mirrors Stitch's brand-anchor pattern: gradient + headline + trust badges.
 * Hidden on mobile; the form takes the full width.
 */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/80 text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
      {/* Decorative blur blobs */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />

      <div className="relative">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <Truck className="h-6 w-6" />
          </div>
          <span className="font-display text-2xl font-bold tracking-tight">SendIT</span>
        </div>

        <h1 className="mt-16 font-display text-5xl font-bold leading-[1.05] tracking-tight">
          Ondo&apos;s fastest <br />
          delivery network.
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-primary-foreground/85">
          Send parcels across Ondo in minutes. Real-time tracking, ML-priced
          delivery, and verified drivers — from Akure to Okitipupa.
        </p>
      </div>

      <div className="relative space-y-6">
        {/* Trust badges */}
        <div className="flex flex-wrap gap-3">
          <Badge icon={<ShieldCheck className="h-3.5 w-3.5" />} label="Verified drivers" />
          <Badge icon={<MapPin className="h-3.5 w-3.5" />} label="Real-time tracking" />
          <Badge icon={<Truck className="h-3.5 w-3.5" />} label="Fair ML pricing" />
        </div>

        {/* Customer avatars (initial-letter fallbacks since we don't have real photos) */}
        <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 backdrop-blur-sm">
          <div className="flex -space-x-2">
            <Avatar fallback="TA" />
            <Avatar fallback="AO" />
            <Avatar fallback="FI" />
          </div>
          <div className="text-sm">
            <p className="font-semibold">Trusted by 10,000+ merchants</p>
            <p className="text-xs text-primary-foreground/70">across Ondo State</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function Badge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
      {icon}
      {label}
    </span>
  );
}

function Avatar({ fallback }: { fallback: string }) {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-primary bg-white text-xs font-bold text-primary">
      {fallback}
    </div>
  );
}
