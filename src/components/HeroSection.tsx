import { useState, useCallback, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";

const HEADLINE_TEXT = "Stop managing your brain.";
const SUBHEADING_TEXT = "Start living your life.";
const TAGLINE_TEXT =
  "Your AI companion that thinks, captures, and organizes — so you don't have to.";

const submittedEmails = new Set<string>();

function simulateWaitlistSubmit(email: string): Promise<{ ok: boolean }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (Math.random() < 0.08) {
        resolve({ ok: false });
        return;
      }
      submittedEmails.add(email);
      console.log("[Mysl waitlist]", email);
      resolve({ ok: true });
    }, 1600);
  });
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

type FormState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success" }
  | { status: "error"; message: string };

function AnimatedHeadline() {
  const chars = HEADLINE_TEXT.split("");
  const highlightLen = 5;

  return (
    <h1 className="font-display leading-[0.9] tracking-tight">
      {chars.map((char, i) => {
        const isHighlighted = i < highlightLen;
        return (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 40, rotateX: -30 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{
              duration: 0.45,
              delay: 0.4 + i * 0.035,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className={`inline-block origin-bottom ${
              isHighlighted ? "text-mysl-red" : "text-mysl-offwhite"
            }`}
            style={{
              fontSize: "clamp(1.6rem, 4vw, 3.2rem)",
            }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        );
      })}
    </h1>
  );
}

function AnimatedSubheading() {
  return (
    <motion.p
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 1.8, ease: "easeOut" }}
      className="font-sans font-light tracking-wide text-mysl-offwhite"
      style={{ fontSize: "clamp(1rem, 2.5vw, 1.5rem)" }}
      
    >
      {SUBHEADING_TEXT}
    </motion.p>
  );
}

function AnimatedTagline() {
  return (
    <motion.p
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 2.6, ease: "easeOut" }}
      className="font-sans font-light leading-relaxed text-mysl-gray"
      style={{ fontSize: "clamp(0.75rem, 1.2vw, 0.9rem)" }}
    >
      {TAGLINE_TEXT}
    </motion.p>
  );
}

function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<FormState>({ status: "idle" });

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      const trimmed = email.trim();
      if (!trimmed || !isValidEmail(trimmed)) {
        setState({ status: "error", message: "Please enter a valid email" });
        return;
      }
      if (submittedEmails.has(trimmed)) {
        setState({ status: "error", message: "You're already on the list!" });
        return;
      }
      setState({ status: "loading" });
      const result = await simulateWaitlistSubmit(trimmed);
      if (result.ok) {
        setState({ status: "success" });
      } else {
        setState({
          status: "error",
          message: "Something went wrong. Please try again.",
        });
      }
    },
    [email],
  );

  const handleRetry = useCallback(() => {
    setState({ status: "idle" });
    setEmail("");
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 3.2, ease: "easeOut" }}
      className="mt-8 w-full max-w-md"
    >
      <AnimatePresence mode="wait">
        {state.status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex items-center justify-center gap-2 rounded-full border border-mysl-red/30 bg-mysl-red/10 px-6 py-3"
          >
            <svg
              className="h-5 w-5 text-mysl-red"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
              />
            </svg>
            <span className="font-sans text-sm font-medium text-mysl-offwhite">
              You&rsquo;re on the list.
            </span>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <input
                id="waitlist-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (state.status === "error") setState({ status: "idle" });
                }}
                placeholder="Enter your email"
                disabled={state.status === "loading"}
                aria-label="Email address"
                aria-invalid={state.status === "error"}
                aria-describedby={state.status === "error" ? "waitlist-error" : undefined}
                className="w-full rounded-full border border-mysl-muted/30 bg-[#1a1a1a] px-5 py-3 font-sans text-sm text-mysl-offwhite placeholder-mysl-muted outline-none transition-all duration-300 focus:border-mysl-red/50 focus:ring-1 focus:ring-mysl-red/30 disabled:opacity-50"
              />
              <AnimatePresence>
                {state.status === "error" && (
                  <motion.p
                    id="waitlist-error"
                    key="error"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute -bottom-5 left-5 font-sans text-[11px] text-mysl-red"
                    role="alert"
                  >
                    {(state as { status: "error"; message: string }).message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              disabled={state.status === "loading"}
              aria-busy={state.status === "loading"}
              className="group relative flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full bg-mysl-red px-7 py-3 font-sans text-sm font-bold text-mysl-offwhite transition-all duration-300 hover:brightness-125 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {state.status === "loading" && (
                <svg
                  className="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
              )}
              <span
                className={
                  state.status === "loading" ? "opacity-60" : "opacity-100"
                }
              >
                {state.status === "loading" ? "Joining..." : "Join waitlist"}
              </span>
              <span className="absolute inset-0 -translate-x-full rounded-full bg-white/10 transition-transform duration-500 group-hover:translate-x-0 group-disabled:hidden" />
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function HeroSection() {
  return (
    <section className="relative z-10 flex flex-col items-center px-4 pt-8 text-center md:pt-4">
      <div className="max-w-4xl">
        <AnimatedHeadline />
      </div>
      <div className="mt-4">
        <AnimatedSubheading />
      </div>
      <div className="mt-3 max-w-lg">
        <AnimatedTagline />
      </div>
      <WaitlistForm />
    </section>
  );
}