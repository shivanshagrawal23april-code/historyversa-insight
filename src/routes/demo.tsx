import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Check, Landmark } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { FieldLabel, TextField, PrimaryButton, AuthError } from "@/components/auth/AuthShell";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Request a demo — HistoryVersa" },
      {
        name: "description",
        content:
          "See how HistoryVersa supports scholarship, education, and discovery. Request a personalized demo for your institution.",
      },
    ],
  }),
  component: DemoPage,
});

interface Form {
  fullName: string;
  workEmail: string;
  organization: string;
  role: string;
  region: string;
  researchInterest: string;
  preferredTime: string;
  message: string;
}

const initial: Form = {
  fullName: "",
  workEmail: "",
  organization: "",
  role: "",
  region: "",
  researchInterest: "",
  preferredTime: "",
  message: "",
};

function DemoPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Form>(initial);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  function upd<K extends keyof Form>(k: K, v: Form[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function next() {
    if (step === 1 && (!form.fullName || !form.workEmail)) return;
    if (step === 2 && (!form.organization || !form.role || !form.region)) return;
    setStep(step + 1);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.researchInterest.trim()) return;
    setSubmitting(true);
    try {
      await apiFetch("/api/demo-requests", {
        method: "POST",
        body: JSON.stringify(form),
        auth: false,
      });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  const steps = ["Who you are", "Your institution", "What you'd research"];

  return (
    <div className="relative min-h-screen bg-black text-cream overflow-hidden">
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[900px] rounded-full blur-[140px] opacity-[0.14]"
          style={{ background: "radial-gradient(closest-side, #DEDBC8, transparent)" }}
        />
        <div className="absolute inset-0 noise-overlay" />
      </div>
      <header className="relative mx-auto max-w-6xl px-6 py-6">
        <Link to="/" className="inline-flex items-center gap-2">
          <span className="grid place-items-center h-7 w-7 rounded-full border border-white/10 bg-white/[0.03]">
            <Landmark className="h-3.5 w-3.5 text-cream" />
          </span>
          <span className="text-cream text-sm tracking-tight font-bold">
            History<span className="italic-serif text-primary">Versa</span>
          </span>
        </Link>
      </header>
      <main className="relative mx-auto max-w-3xl px-6 pb-24">
        <div className="text-[11px] uppercase tracking-[0.22em] text-cream-dim">Request a demo</div>
        <h1 className="mt-4 text-[36px] md:text-[46px] leading-[1.05] tracking-[-0.02em] font-extrabold text-cream">
          See HistoryVersa built around <span className="italic-serif text-primary">your research</span>.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-gray-400">
          Share a few details and we'll tailor a walkthrough to your institution and area of study.
          Most demos take 30 minutes.
        </p>

        <div className="mt-10 rounded-3xl border border-white/10 bg-surface-1 p-6 md:p-9">
          {done ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8"
            >
              <div className="mx-auto grid place-items-center h-12 w-12 rounded-full bg-primary/15 border border-primary/30">
                <Check className="h-5 w-5 text-primary" />
              </div>
              <h2 className="mt-5 text-[22px] tracking-tight font-extrabold text-cream">
                Request received.
              </h2>
              <p className="mt-2 text-sm text-gray-400 max-w-md mx-auto">
                A member of the HistoryVersa team will be in touch shortly to schedule your walkthrough.
              </p>
              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 text-[13px] text-cream-dim hover:text-cream"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to home
              </Link>
            </motion.div>
          ) : (
            <>
              {/* Stepper */}
              <div className="flex items-center gap-3 mb-8">
                {steps.map((label, i) => {
                  const n = i + 1;
                  const active = n === step;
                  const done = n < step;
                  return (
                    <div key={label} className="flex items-center gap-3 flex-1">
                      <div
                        className={`h-6 w-6 rounded-full grid place-items-center text-[11px] font-semibold border ${
                          done
                            ? "bg-primary text-black border-primary"
                            : active
                              ? "bg-white/[0.06] text-cream border-white/30"
                              : "bg-transparent text-gray-500 border-white/10"
                        }`}
                      >
                        {done ? <Check className="h-3 w-3" /> : n}
                      </div>
                      <span
                        className={`text-[12px] uppercase tracking-[0.14em] ${active ? "text-cream" : "text-cream-dim"}`}
                      >
                        {label}
                      </span>
                      {i < steps.length - 1 && <div className="flex-1 h-px bg-white/10" />}
                    </div>
                  );
                })}
              </div>

              <AuthError error={error} />

              <form onSubmit={submit} className="space-y-5">
                {step === 1 && (
                  <>
                    <div>
                      <FieldLabel>Full name</FieldLabel>
                      <TextField required value={form.fullName} onChange={(e) => upd("fullName", e.target.value)} />
                    </div>
                    <div>
                      <FieldLabel>Work email</FieldLabel>
                      <TextField
                        type="email"
                        required
                        value={form.workEmail}
                        onChange={(e) => upd("workEmail", e.target.value)}
                      />
                    </div>
                  </>
                )}
                {step === 2 && (
                  <>
                    <div>
                      <FieldLabel>Organization</FieldLabel>
                      <TextField
                        required
                        placeholder="University, museum, school, research group…"
                        value={form.organization}
                        onChange={(e) => upd("organization", e.target.value)}
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel>Your role</FieldLabel>
                        <TextField
                          required
                          placeholder="Professor, curator, researcher…"
                          value={form.role}
                          onChange={(e) => upd("role", e.target.value)}
                        />
                      </div>
                      <div>
                        <FieldLabel>Region / country</FieldLabel>
                        <TextField
                          required
                          value={form.region}
                          onChange={(e) => upd("region", e.target.value)}
                        />
                      </div>
                    </div>
                  </>
                )}
                {step === 3 && (
                  <>
                    <div>
                      <FieldLabel>What would you like to research?</FieldLabel>
                      <textarea
                        required
                        rows={4}
                        placeholder="e.g. comparative decline of late-antique empires, cultural diffusion along the Silk Road, dynastic succession in Song China…"
                        value={form.researchInterest}
                        onChange={(e) => upd("researchInterest", e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-cream text-[14px] outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30 transition"
                      />
                    </div>
                    <div>
                      <FieldLabel>Preferred demo time (optional)</FieldLabel>
                      <TextField
                        placeholder="e.g. weekday afternoons, UTC+1"
                        value={form.preferredTime}
                        onChange={(e) => upd("preferredTime", e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel>Anything else? (optional)</FieldLabel>
                      <textarea
                        rows={3}
                        value={form.message}
                        onChange={(e) => upd("message", e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-cream text-[14px] outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30 transition"
                      />
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between pt-2">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep(step - 1)}
                      className="inline-flex items-center gap-2 text-[13px] text-cream-dim hover:text-cream"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back
                    </button>
                  ) : (
                    <span />
                  )}
                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={next}
                      className="inline-flex items-center gap-2 rounded-full bg-primary text-black text-[14px] font-semibold px-5 py-2.5 hover:bg-white transition-colors"
                    >
                      Continue <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <PrimaryButton disabled={submitting} type="submit" className="w-auto">
                      {submitting ? "Submitting…" : "Request demo"}
                    </PrimaryButton>
                  )}
                </div>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-[12px] text-gray-500">
          No obligation. Built for institutions, researchers, and serious explorers.
        </p>
      </main>
    </div>
  );
}
