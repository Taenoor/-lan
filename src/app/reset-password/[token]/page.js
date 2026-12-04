"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Eye, EyeOff, Sparkles, Flower2, CheckCircle2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

function FloatingField({ id, label, visible, onToggle, autoComplete }) {
  return (
    <div className="reset-field relative">
      <input
        id={id}
        name={id}
        type={visible ? "text" : "password"}
        placeholder=" "
        autoComplete={autoComplete}
        required
        minLength={8}
        className="reset-input h-[54px] w-full rounded-xl border border-[#e5e0d6] bg-[#fffefa] px-4 pr-12 text-[12px] text-[#302f27] outline-none transition-all duration-300 hover:border-[#b7b19f] focus:border-[#888a70] focus:bg-white focus:shadow-[0_0_0_4px_rgba(136,138,112,0.09)]"
      />

      <span className="reset-placeholder">{label}</span>

      <label htmlFor={id} className="reset-floating-label">
        {label}
      </label>

      <button
        type="button"
        onClick={onToggle}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute right-4 top-1/2 z-20 -translate-y-1/2 text-[#969187] transition-all duration-300 hover:scale-110 hover:text-[#302f27]"
      >
        {visible ? (
          <EyeOff size={17} strokeWidth={1.5} />
        ) : (
          <Eye size={17} strokeWidth={1.5} />
        )}
      </button>
    </div>
  );
}

export default function ResetPasswordPage() {
  const params = useParams();
  const router = useRouter();

  const token = typeof params.token === "string" ? params.token : "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting || isComplete) return;

    setError("");
    setSuccess("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(
      formData.get("confirmPassword") ?? ""
    );

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      setError("This reset link is invalid. Please request a new one.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords don't match. Please try again.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Your password cannot exceed 72 bytes.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        setError(
          data?.message ||
            "We couldn't reset your password. Please request a new link."
        );
        return;
      }

      setSuccess(
        data.message ||
          "Your password has been changed successfully. You can now sign in."
      );
      setIsComplete(true);
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="elan-reset relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f3f1ea] px-4 py-8 text-[#302f27] sm:px-8">
      <div className="reset-decoration reset-decoration-one" />
      <div className="reset-decoration reset-decoration-two" />
      <div className="reset-decoration reset-decoration-three" />

      <div className="reset-card relative grid w-full max-w-[940px] overflow-hidden rounded-[26px] border border-white/80 bg-white shadow-[0_25px_100px_rgba(62,59,44,0.11)] lg:min-h-[570px] lg:grid-cols-[1fr_1fr]">
        <section className="relative hidden overflow-hidden bg-[#dedfd0] p-10 lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="reset-art-ring reset-art-ring-one" />
          <div className="reset-art-ring reset-art-ring-two" />
          <div className="reset-art-ring reset-art-ring-three" />
          <div className="reset-art-ring reset-art-ring-four" />

          <div className="reset-art-orb absolute right-[15%] top-[22%] flex h-[170px] w-[170px] items-center justify-center rounded-full bg-[#c4c7b1] shadow-[inset_-18px_-20px_45px_rgba(76,79,58,0.13),0_25px_60px_rgba(76,79,58,0.12)]">
            <div className="flex h-[130px] w-[130px] items-center justify-center rounded-full border border-white/60">
              <Flower2
                size={66}
                strokeWidth={0.7}
                className="reset-art-flower text-[#73775c]"
              />
            </div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-[10px] text-[#70745a]">
              <Sparkles size={14} strokeWidth={1.4} />
              A NEW BEGINNING
            </div>
          </div>

          <div className="relative z-10 mb-1">
            <p className="mb-3 text-[10px] text-[#777a63]">
              YOUR ACCOUNT, YOUR WAY
            </p>

            <h2 className="reset-serif text-[49px] leading-[1.08] text-[#3a3c2f] xl:text-[57px]">
              A fresh
              <br />
              <span className="italic">beginning.</span>
            </h2>

            <p className="mt-4 max-w-[280px] text-[12px] leading-6 text-[#696d57]">
              A little reset, and you're right back where you belong.
              Your Elan world is waiting.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-[#b9bba8] pt-4 text-[9px] text-[#73765f]">
            <span>ESSENCE · CHARACTER · IDENTITY</span>
            <span>ELAN</span>
          </div>
        </section>

        <section className="relative z-10 flex items-center justify-center px-6 py-9 sm:px-9 sm:py-10 lg:px-9 xl:px-11">
          <div className="w-full max-w-[370px]">
            <div className="reset-heading mb-7 text-center">
              <div className="reset-logo mx-auto mb-4 flex h-[42px] w-[42px] items-center justify-center rounded-2xl border border-[#e8e4d9] bg-[#f7f6f0] text-[#83866a]">
                {isComplete ? (
                  <CheckCircle2 size={19} strokeWidth={1.4} />
                ) : (
                  <Sparkles size={18} strokeWidth={1.4} />
                )}
              </div>

              <p className="mb-2 text-[10px] text-[#979183]">
                {isComplete ? "ALL SET" : "A FRESH START"}
              </p>

              <h1 className="reset-serif animate-reset-heading text-[34px] leading-tight sm:text-[38px]">
                {isComplete
                  ? "Password updated"
                  : "Create a new password"}
              </h1>

              <p className="mt-2 text-[12px] leading-5 text-[#89857b]">
                {isComplete
                  ? "Your account is ready for you again."
                  : "Choose a new password to secure your Elan account."}
              </p>
            </div>

            {isComplete ? (
              <div className="reset-success-panel rounded-2xl border border-[#e2e7d9] bg-[#f3f5ed] p-5 text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#697653]">
                  <CheckCircle2 size={21} strokeWidth={1.5} />
                </div>

                <p className="text-[12px] leading-6 text-[#626b52]">
                  {success}
                </p>

                <Link
                  href="/account"
                  className="group mt-5 flex h-[49px] w-full items-center justify-between rounded-xl bg-[#34362a] px-5 text-[11px] text-white transition-all duration-300 hover:bg-[#505342] hover:shadow-[0_8px_20px_rgba(52,54,42,0.16)]"
                >
                  <span>Back to sign in</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 transition-transform duration-300 group-hover:translate-x-1">
                    <ArrowRight size={15} strokeWidth={1.5} />
                  </span>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="reset-form space-y-4">
                <FloatingField
                  id="password"
                  label="Enter your new password"
                  visible={showPassword}
                  onToggle={() => setShowPassword((value) => !value)}
                  autoComplete="new-password"
                />

                <FloatingField
                  id="confirmPassword"
                  label="Confirm your new password"
                  visible={showConfirmPassword}
                  onToggle={() =>
                    setShowConfirmPassword((value) => !value)
                  }
                  autoComplete="new-password"
                />

                <div className="rounded-xl border border-[#e8e4d9] bg-[#f7f6f0] px-4 py-3">
                  <p className="text-[10px] leading-5 text-[#777963]">
                    Your password must contain at least 8 characters and
                    cannot exceed 72 bytes.
                  </p>
                </div>

                {error && (
                  <p
                    role="alert"
                    aria-live="polite"
                    className="animate-reset-error rounded-lg bg-[#f5f3ed] px-3 py-2 text-[11px] leading-5 text-[#777963]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="reset-submit group flex h-[51px] w-full items-center justify-between rounded-xl bg-[#34362a] px-5 text-[11px] text-white transition-all duration-300 hover:bg-[#505342] hover:shadow-[0_8px_20px_rgba(52,54,42,0.16)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>
                    {isSubmitting ? "Updating password..." : "Reset my password"}
                  </span>

                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 transition-transform duration-300 group-hover:translate-x-1">
                    <ArrowRight size={15} strokeWidth={1.5} />
                  </span>
                </button>
              </form>
            )}

            {!isComplete && (
              <p className="mt-6 text-center text-[11px] text-[#817d74]">
                Changed your mind?{" "}
                <Link
                  href="/account"
                  className="font-medium text-[#34362a] underline decoration-[#c9c5ba] underline-offset-4 transition-colors duration-300 hover:text-[#777963]"
                >
                  Back to sign in
                </Link>
              </p>
            )}
          </div>
        </section>
      </div>

      <style jsx global>{`
        .elan-reset {
          font-family: "Poppins", sans-serif;
          letter-spacing: normal;
          isolation: isolate;
        }

        .elan-reset .reset-serif {
          font-family: "Georgia", "Times New Roman", serif;
          font-weight: 400;
          letter-spacing: normal;
        }

        .reset-card {
          animation: elan-reset-card-enter 900ms cubic-bezier(0.16, 1, 0.3, 1) both;
          transform-origin: center;
        }

        .reset-decoration {
          position: absolute;
          z-index: -1;
          pointer-events: none;
          border-radius: 50%;
          filter: blur(1px);
        }

        .reset-decoration-one {
          width: 300px;
          height: 300px;
          top: -100px;
          left: -90px;
          background: rgba(207, 210, 188, 0.55);
          animation: elan-reset-drift-one 16s ease-in-out infinite alternate;
        }

        .reset-decoration-two {
          width: 380px;
          height: 380px;
          bottom: -180px;
          right: -110px;
          background: rgba(220, 214, 196, 0.6);
          animation: elan-reset-drift-two 19s ease-in-out infinite alternate;
        }

        .reset-decoration-three {
          width: 130px;
          height: 130px;
          top: 15%;
          right: 9%;
          border: 1px solid rgba(136, 138, 112, 0.18);
          animation: elan-reset-rotate 24s linear infinite;
        }

        .reset-heading {
          animation: elan-reset-fade-up 800ms 120ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .reset-logo {
          animation: elan-reset-logo-enter 700ms 300ms cubic-bezier(0.16, 1, 0.3, 1) both;
          transition:
            transform 350ms ease,
            background-color 350ms ease,
            border-color 350ms ease;
        }

        .reset-logo:hover {
          transform: translateY(-3px) rotate(-6deg);
          background-color: #eeeee4;
          border-color: #d5d6c5;
        }

        .animate-reset-heading {
          animation: elan-reset-heading-enter 550ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .reset-form > * {
          animation: elan-reset-field-enter 600ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .reset-form > *:nth-child(1) {
          animation-delay: 100ms;
        }

        .reset-form > *:nth-child(2) {
          animation-delay: 160ms;
        }

        .reset-form > *:nth-child(3) {
          animation-delay: 220ms;
        }

        .reset-form > *:nth-child(4) {
          animation-delay: 280ms;
        }

        .reset-field {
          isolation: isolate;
        }

        .reset-input {
          position: relative;
          z-index: 1;
          transition:
            border-color 350ms cubic-bezier(0.2, 0.8, 0.2, 1),
            background-color 350ms ease,
            box-shadow 350ms ease;
        }

        .reset-placeholder {
          position: absolute;
          z-index: 2;
          left: 16px;
          top: 50%;
          color: #969187;
          font-size: 12px;
          line-height: 1;
          pointer-events: none;
          opacity: 1;
          transform: translateY(-50%);
          transition:
            opacity 240ms ease,
            transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .reset-floating-label {
          position: absolute;
          z-index: 3;
          left: 12px;
          top: 50%;
          padding: 0 4px;
          background: #fff;
          color: #888a70;
          font-size: 10px;
          line-height: 1.2;
          pointer-events: none;
          opacity: 0;
          transform: translateY(-50%) scale(0.96);
          transform-origin: left center;
          transition:
            top 320ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 220ms ease;
        }

        .reset-field:focus-within .reset-placeholder,
        .reset-field:has(.reset-input:not(:placeholder-shown)) .reset-placeholder {
          opacity: 0;
          transform: translateY(calc(-50% - 5px));
        }

        .reset-field:focus-within .reset-floating-label,
        .reset-field:has(.reset-input:not(:placeholder-shown)) .reset-floating-label {
          top: 0;
          opacity: 1;
          transform: translateY(-50%) scale(1);
        }

        .reset-field:focus-within .reset-floating-label {
          color: #777963;
        }

        .reset-submit {
          position: relative;
          overflow: hidden;
        }

        .reset-submit::before {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 70%;
          height: 100%;
          background: linear-gradient(
            110deg,
            transparent,
            rgba(255, 255, 255, 0.12),
            transparent
          );
          transform: skewX(-20deg);
          transition: left 650ms ease;
          pointer-events: none;
        }

        .reset-submit:hover::before {
          left: 150%;
        }

        .reset-art-ring {
          position: absolute;
          border: 1px solid rgba(151, 154, 128, 0.45);
          border-radius: 50%;
          pointer-events: none;
        }

        .reset-art-ring-one {
          width: 340px;
          height: 340px;
          top: -80px;
          right: -95px;
          animation: elan-reset-ring-breathe 8s ease-in-out infinite;
        }

        .reset-art-ring-two {
          width: 235px;
          height: 235px;
          top: -2px;
          right: -25px;
          animation: elan-reset-ring-breathe 8s 500ms ease-in-out infinite;
        }

        .reset-art-ring-three {
          width: 270px;
          height: 270px;
          bottom: 15%;
          left: 12%;
          border-color: rgba(255, 255, 255, 0.6);
          animation: elan-reset-ring-breathe 10s 300ms ease-in-out infinite;
        }

        .reset-art-ring-four {
          width: 195px;
          height: 195px;
          bottom: 19%;
          left: 17%;
          border-color: rgba(255, 255, 255, 0.6);
          animation: elan-reset-ring-breathe 10s 800ms ease-in-out infinite;
        }

        .reset-art-orb {
          animation: elan-reset-float 7s ease-in-out infinite;
          will-change: transform;
        }

        .reset-art-flower {
          animation: elan-reset-flower-turn 30s linear infinite;
          transition: color 500ms ease;
        }

        .reset-art-orb:hover .reset-art-flower {
          color: #555941;
        }

        .reset-success-panel {
          animation: elan-reset-fade-up 500ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .animate-reset-error {
          animation: elan-reset-error-enter 300ms ease both;
        }

        @keyframes elan-reset-card-enter {
          from {
            opacity: 0;
            transform: translateY(22px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes elan-reset-fade-up {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes elan-reset-field-enter {
          from {
            opacity: 0;
            transform: translateY(9px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes elan-reset-heading-enter {
          from {
            opacity: 0;
            transform: translateY(7px);
            filter: blur(3px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }

        @keyframes elan-reset-logo-enter {
          from {
            opacity: 0;
            transform: scale(0.8) rotate(-10deg);
          }
          to {
            opacity: 1;
            transform: scale(1) rotate(0);
          }
        }

        @keyframes elan-reset-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-11px);
          }
        }

        @keyframes elan-reset-drift-one {
          from {
            transform: translate(0, 0) scale(1);
          }
          to {
            transform: translate(55px, 45px) scale(1.12);
          }
        }

        @keyframes elan-reset-drift-two {
          from {
            transform: translate(0, 0) scale(1);
          }
          to {
            transform: translate(-45px, -35px) scale(1.1);
          }
        }

        @keyframes elan-reset-rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes elan-reset-flower-turn {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes elan-reset-ring-breathe {
          0%, 100% {
            opacity: 0.65;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.035);
          }
        }

        @keyframes elan-reset-error-enter {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .elan-reset *,
          .elan-reset *::before,
          .elan-reset *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </main>
  );
}