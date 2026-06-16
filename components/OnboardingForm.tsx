"use client";
import { useState } from "react";
import { useStore } from "@/store";
import { useRouter } from "next/navigation";

export function OnboardingForm() {
  const router = useRouter();
  const { profile, setProfile } = useStore();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const description = profile.description?.trim();
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          description: description ? description : undefined,
          saved: undefined,
        }),
      });
      if (res.ok) {
        setProfile({ saved: true });
        router.push("/dashboard");
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,74,198,0.08),transparent_28%),radial-gradient(circle_at_top_right,rgba(148,55,0,0.06),transparent_24%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-center gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
          <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-sm">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2l7.5 4.25v8.5L12 19l-7.5-4.25v-8.5L12 2z" />
              <path d="M12 8v8" />
              <path d="M8.5 10.5 12 12.5l3.5-2" />
            </svg>
          </div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Set up your profile
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Define the trade, region, project size, and a short description so
            the dashboard and matching pipeline stay focused.
          </p>
        </section>

        <section className="mx-auto w-full max-w-xl rounded-2xl border border-border bg-card/95 p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Trade / Keywords
              </label>
              <input
                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                required
                value={profile.trade}
                onChange={(e) => setProfile({ trade: e.target.value })}
                placeholder="e.g. boiler replacement, HVAC"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Location
              </label>
              <input
                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                required
                value={profile.location}
                onChange={(e) => setProfile({ location: e.target.value })}
                placeholder="e.g. New York"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Project Size
              </label>
              <select
                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                value={profile.size}
                onChange={(e) => setProfile({ size: e.target.value as any })}
              >
                <option value="small">Small (&lt; $100k)</option>
                <option value="medium">Medium ($100k - $1M)</option>
                <option value="large">Large (&gt; $1M)</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-foreground">
                  Description
                </label>
                <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Recommended
                </span>
              </div>
              <textarea
                className="min-h-28 w-full resize-y rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                value={profile.description ?? ""}
                onChange={(e) => setProfile({ description: e.target.value })}
                maxLength={400}
                placeholder="Briefly describe your specialty, service area, or the kinds of bids you want to see."
              />
              <p className="text-xs text-muted-foreground">
                Optional. Keep it under 400 characters.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Email (for digests)
              </label>
              <input
                type="email"
                required
                className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                value={profile.email}
                onChange={(e) => setProfile({ email: e.target.value })}
                placeholder="name@company.com"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save profile"}
            </button>
          </form>
        </section>

        <p className="text-center text-sm text-muted-foreground">
          Secure connection. Data is used only for procurement matching.
        </p>
      </div>
    </main>
  );
}
