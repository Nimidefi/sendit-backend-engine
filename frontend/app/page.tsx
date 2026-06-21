import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Truck, MapPin, ShieldCheck, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="font-display text-2xl font-bold tracking-tight text-primary">
          SendIT
        </Link>
        <nav className="flex gap-2">
          <Button asChild variant="ghost">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Get started</Link>
          </Button>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-12 pb-20 text-center sm:pt-20">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          Live in Ondo State
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-balance font-display text-4xl font-bold tracking-tight sm:text-6xl">
          Send anything, <span className="text-primary">anywhere</span> in Ondo.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground">
          Real-time tracking, ML-priced delivery, and verified drivers. From
          Akure to Okitipupa in minutes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/register">
              Create an account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">I already have an account</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-20 sm:grid-cols-3">
        <Feature
          icon={<Truck className="h-6 w-6" />}
          title="Fast claims"
          body="Drivers see and claim orders instantly from the moment they're created."
        />
        <Feature
          icon={<MapPin className="h-6 w-6" />}
          title="Live tracking"
          body="Watch your driver move in real time on the map. No more guesswork."
        />
        <Feature
          icon={<ShieldCheck className="h-6 w-6" />}
          title="Verified drivers"
          body="OTP-verified drivers, transparent ML pricing, no surprises."
        />
      </section>
    </main>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
