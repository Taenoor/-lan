"use client";

import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Sparkles, Flower2, ArrowLeft } from "lucide-react";

function FloatingField({
  id,
  label,
  type = "text",
  autoComplete,
  visible,
  onToggle,
}) {
  const inputType = onToggle ? (visible ? "text" : "password") : type;

  return (
    <div className="account-field relative">
      <input
        id={id}
        name={id}
        type={inputType}
        placeholder=" "
        autoComplete={autoComplete}
        required
        minLength={id.toLowerCase().includes("password") ? 8 : undefined}
        className="account-input h-[54px] w-full rounded-xl border border-[#e5e0d6] bg-[#fffefa] px-4 text-[12px] text-[#302f27] outline-none transition-all duration-300 hover:border-[#b7b19f] focus:border-[#888a70] focus:bg-white focus:shadow-[0_0_0_4px_rgba(136,138,112,0.09)]"
      />

      <span className="account-placeholder">{label}</span>

      <label htmlFor={id} className="account-floating-label">
        {label}
      </label>

      {onToggle && (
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
      )}
    </div>
  );
}

export default function AccountPage() {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignup = mode === "signup";
  const isForgot = mode === "forgot";

  function changeMode(nextMode) {
    setMode(nextMode);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setError("");
    setSuccess("");
    setIsSubmitting(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");
    setSuccess("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (isForgot) {
      setIsSubmitting(true);

      try {
        const response = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify({ email }),
        });

        const data = await response.json().catch(() => null);

        if (!response.ok || !data?.success) {
          setError(
            data?.message ||
              "Unable to process your request. Please try again."
          );
          return;
        }

        setSuccess(
          data.message ||
            "If an account exists with this email, a password reset link will be sent."
        );
      } catch {
        setError("Unable to connect. Please try again.");
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    if (!isSignup) {
      setIsSubmitting(true);

      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify({
            email,
            password,
            rememberMe,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Unable to sign in. Please try again.");
          return;
        }

        setSuccess("Signed in successfully!");
        window.location.href = "/";
      } catch {
        setError("Unable to connect. Please try again.");
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    const name = String(formData.get("name") ?? "").trim();
    const confirmPassword = String(
      formData.get("confirmPassword") ?? ""
    );

    if (password !== confirmPassword) {
      setError("Your passwords don't match. Please try again.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        setError(
          data?.message || "We couldn't create your account. Please try again."
        );
        return;
      }

      setSuccess("Account created successfully! Redirecting...");
      window.location.href = "/";
    } catch {
      setError(
        "We couldn't reach the server. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="elan-account relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f3f1ea] px-4 py-8 text-[#302f27] sm:px-8">
      <div className="account-decoration account-decoration-one" />
      <div className="account-decoration account-decoration-two" />
      <div className="account-decoration account-decoration-three" />

      <div className="account-card relative grid w-full max-w-[940px] overflow-hidden rounded-[26px] border border-white/80 bg-white shadow-[0_25px_100px_rgba(62,59,44,0.11)] lg:min-h-[570px] lg:grid-cols-[1fr_1fr]">
        <section className="relative order-2 hidden overflow-hidden bg-[#dedfd0] p-10 lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="art-ring art-ring-one" />
          <div className="art-ring art-ring-two" />
          <div className="art-ring art-ring-three" />
          <div className="art-ring art-ring-four" />

          <div className="art-orb absolute right-[15%] top-[22%] flex h-[170px] w-[170px] items-center justify-center rounded-full bg-[#c4c7b1] shadow-[inset_-18px_-20px_45px_rgba(76,79,58,0.13),0_25px_60px_rgba(76,79,58,0.12)]">
            <div className="flex h-[130px] w-[130px] items-center justify-center rounded-full border border-white/60">
              <Flower2
                size={66}
                strokeWidth={0.7}
                className="art-flower text-[#73775c]"
              />
            </div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-[10px] text-[#70745a]">
              <Sparkles size={14} strokeWidth={1.4} />
              YOUR WORLD, YOUR WAY
            </div>
          </div>

          <div className="relative z-10 mb-1">
            <p className="mb-3 text-[10px] text-[#777a63]">
              A LITTLE SPACE TO CALL YOURS
            </p>

            <h2 className="account-serif text-[49px] leading-[1.08] text-[#3a3c2f] xl:text-[57px]">
              The art of
              <br />
              being <span className="italic">you.</span>
            </h2>

            <p className="mt-4 max-w-[280px] text-[12px] leading-6 text-[#696d57]">
              Your favourites, your discoveries, your own little world.
              Welcome to Elan.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-[#b9bba8] pt-4 text-[9px] text-[#73765f]">
            <span>ESSENCE · CHARACTER · IDENTITY</span>
            <span>ELAN</span>
          </div>
        </section>

        <section className="relative z-10 order-1 flex items-center justify-center px-6 py-7 sm:px-9 sm:py-8 lg:order-2 lg:px-9 xl:px-11">
          <div className="w-full max-w-[370px]">
            <div className="account-heading mb-6 text-center">
              <div className="account-logo mx-auto mb-4 flex h-[42px] w-[42px] items-center justify-center rounded-2xl border border-[#e8e4d9] bg-[#f7f6f0] text-[#83866a]">
                <Sparkles size={18} strokeWidth={1.4} />
              </div>

              <p className="mb-2 text-[10px] text-[#979183]">
                {isForgot
                  ? "A FRESH START"
                  : isSignup
                    ? "A LOVELY PLACE TO BEGIN"
                    : "IT'S NICE TO HAVE YOU HERE"}
              </p>

              <h1
                key={mode}
                className="account-serif animate-heading text-[34px] leading-tight sm:text-[38px]"
              >
                {isForgot
                  ? "Forgot your password?"
                  : isSignup
                    ? "Join the world of Elan"
                    : "Welcome back"}
              </h1>

              <p className="mt-2 text-[12px] leading-5 text-[#89857b]">
                {isForgot
                  ? "Let's help you get back into your account."
                  : isSignup
                    ? "Create your account and make yourself at home."
                    : "Sign in and pick up right where you left off."}
              </p>
            </div>

            {!isForgot && (
              <div className="account-tabs mb-5 grid grid-cols-2 rounded-xl bg-[#f2f1eb] p-1">
                <button
                  type="button"
                  onClick={() => changeMode("login")}
                  className={`rounded-lg py-2.5 text-[11px] transition-all duration-300 ${
                    !isSignup
                      ? "bg-white text-[#302f27] shadow-sm"
                      : "text-[#8b877d] hover:text-[#302f27]"
                  }`}
                >
                  Sign in
                </button>

                <button
                  type="button"
                  onClick={() => changeMode("signup")}
                  className={`rounded-lg py-2.5 text-[11px] transition-all duration-300 ${
                    isSignup
                      ? "bg-white text-[#302f27] shadow-sm"
                      : "text-[#8b877d] hover:text-[#302f27]"
                  }`}
                >
                  Create account
                </button>
              </div>
            )}

            <form
              key={mode}
              onSubmit={handleSubmit}
              className="account-form space-y-4"
            >
              {isSignup && (
                <FloatingField
                  id="name"
                  label="Enter your name"
                  autoComplete="name"
                />
              )}

              <FloatingField
                id="email"
                label="Enter your email"
                type="email"
                autoComplete="email"
              />

              {!isForgot && (
                <FloatingField
                  id="password"
                  label="Enter your password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  visible={showPassword}
                  onToggle={() => setShowPassword((value) => !value)}
                />
              )}

              {isSignup && (
                <FloatingField
                  id="confirmPassword"
                  label="Confirm your password"
                  autoComplete="new-password"
                  visible={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword((value) => !value)}
                />
              )}

              {!isSignup && !isForgot && (
                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={rememberMe}
                    onClick={() => setRememberMe((value) => !value)}
                    className="flex items-center gap-2 text-[10px] text-[#77736b] transition-colors hover:text-[#302f27]"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition-all duration-200 ${
                        rememberMe
                          ? "border-[#777963] bg-[#777963] text-white"
                          : "border-[#d6d2c8] bg-white"
                      }`}
                    >
                      {rememberMe ? "✓" : ""}
                    </span>
                    Remember me
                  </button>

                  <button
                    type="button"
                    onClick={() => changeMode("forgot")}
                    className="text-[10px] text-[#777963] underline decoration-[#d7d4c9] underline-offset-4 transition-colors hover:text-[#302f27]"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {isSignup && (
                <p className="text-[10px] leading-5 text-[#89857b]">
                  By creating an account, you agree to our terms and privacy
                  policy.
                </p>
              )}

              {isForgot && (
                <div className="rounded-xl border border-[#e8e4d9] bg-[#f7f6f0] px-4 py-3">
                  <p className="text-[10px] leading-5 text-[#777963]">
                    Enter the email address associated with your account. If
                    an account exists, we'll send you a secure link to reset
                    your password.
                  </p>
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  aria-live="polite"
                  className="animate-error rounded-lg bg-[#f5f3ed] px-3 py-2 text-[11px] leading-5 text-[#777963]"
                >
                  {error}
                </p>
              )}

              {success && (
                <p
                  role="status"
                  aria-live="polite"
                  className="rounded-lg bg-[#eff3e9] px-3 py-2 text-[11px] leading-5 text-[#596548]"
                >
                  {success}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="account-submit group flex h-[51px] w-full items-center justify-between rounded-xl bg-[#34362a] px-5 text-[11px] text-white transition-all duration-300 hover:bg-[#505342] hover:shadow-[0_8px_20px_rgba(52,54,42,0.16)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? isForgot
                      ? "Sending recovery link..."
                      : isSignup
                        ? "Creating your account..."
                        : "Signing you in..."
                    : isForgot
                      ? "Send recovery link"
                      : isSignup
                        ? "Create my account"
                        : "Sign in to Elan"}
                </span>

                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight size={15} strokeWidth={1.5} />
                </span>
              </button>
            </form>

            {!isForgot && (
              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#ece9e1]" />
                <span className="text-[9px] text-[#aaa59a]">OR</span>
                <div className="h-px flex-1 bg-[#ece9e1]" />
              </div>
            )}

            <p className="text-center text-[11px] text-[#817d74]">
              {isForgot ? (
                <>
                  Remember your password?{" "}
                  <button
                    type="button"
                    onClick={() => changeMode("login")}
                    className="font-medium text-[#34362a] underline decoration-[#c9c5ba] underline-offset-4 transition-colors duration-300 hover:text-[#777963]"
                  >
                    Back to sign in
                  </button>
                </>
              ) : (
                <>
                  {isSignup ? "Already have an account?" : "New to Elan?"}{" "}
                  <button
                    type="button"
                    onClick={() => changeMode(isSignup ? "login" : "signup")}
                    className="font-medium text-[#34362a] underline decoration-[#c9c5ba] underline-offset-4 transition-colors duration-300 hover:text-[#777963]"
                  >
                    {isSignup ? "Sign in" : "Create an account"}
                  </button>
                </>
              )}
            </p>
          </div>
        </section>
      </div>

      <style jsx global>{`
        .elan-account {
          font-family: "Poppins", sans-serif;
          letter-spacing: normal;
          isolation: isolate;
        }

        .elan-account .account-serif {
          font-family: "Georgia", "Times New Roman", serif;
          font-weight: 400;
          letter-spacing: normal;
        }

        .account-card {
          animation: elan-card-enter 900ms cubic-bezier(0.16, 1, 0.3, 1) both;
          transform-origin: center;
        }

        .account-decoration {
          position: absolute;
          z-index: -1;
          pointer-events: none;
          border-radius: 50%;
          filter: blur(1px);
          will-change: transform;
        }

        .account-decoration-one {
          width: 300px;
          height: 300px;
          top: -100px;
          left: -90px;
          background: rgba(207, 210, 188, 0.55);
          animation: elan-drift-one 16s ease-in-out infinite alternate;
        }

        .account-decoration-two {
          width: 380px;
          height: 380px;
          bottom: -180px;
          right: -110px;
          background: rgba(220, 214, 196, 0.6);
          animation: elan-drift-two 19s ease-in-out infinite alternate;
        }

        .account-decoration-three {
          width: 130px;
          height: 130px;
          top: 15%;
          right: 9%;
          border: 1px solid rgba(136, 138, 112, 0.18);
          animation: elan-slow-rotate 24s linear infinite;
        }

        .account-heading {
          animation: elan-fade-up 800ms 120ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .account-logo {
          animation: elan-logo-enter 700ms 300ms cubic-bezier(0.16, 1, 0.3, 1) both;
          transition:
            transform 350ms ease,
            background-color 350ms ease,
            border-color 350ms ease;
        }

        .account-logo:hover {
          transform: translateY(-3px) rotate(-6deg);
          background-color: #eeeee4;
          border-color: #d5d6c5;
        }

        .animate-heading {
          animation: elan-heading-enter 550ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .account-tabs {
          animation: elan-fade-up 700ms 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .account-form > * {
          animation: elan-field-enter 600ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .account-form > *:nth-child(1) {
          animation-delay: 100ms;
        }

        .account-form > *:nth-child(2) {
          animation-delay: 160ms;
        }

        .account-form > *:nth-child(3) {
          animation-delay: 220ms;
        }

        .account-form > *:nth-child(4) {
          animation-delay: 280ms;
        }

        .account-field {
          isolation: isolate;
        }

        .account-input {
          position: relative;
          z-index: 1;
          padding-right: 44px;
          transition:
            border-color 350ms cubic-bezier(0.2, 0.8, 0.2, 1),
            background-color 350ms ease,
            box-shadow 350ms ease;
        }

        .account-placeholder {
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

        .account-floating-label {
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

        .account-field:focus-within .account-placeholder,
        .account-field:has(.account-input:not(:placeholder-shown)) .account-placeholder {
          opacity: 0;
          transform: translateY(calc(-50% - 5px));
        }

        .account-field:focus-within .account-floating-label,
        .account-field:has(.account-input:not(:placeholder-shown)) .account-floating-label {
          top: 0;
          opacity: 1;
          transform: translateY(-50%) scale(1);
        }

        .account-field:focus-within .account-floating-label {
          color: #777963;
        }

        .account-submit {
          position: relative;
          overflow: hidden;
        }

        .account-submit::before {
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

        .account-submit:hover::before {
          left: 150%;
        }

        .art-ring {
          position: absolute;
          border: 1px solid rgba(151, 154, 128, 0.45);
          border-radius: 50%;
          pointer-events: none;
        }

        .art-ring-one {
          width: 340px;
          height: 340px;
          top: -80px;
          right: -95px;
          animation: elan-ring-breathe 8s ease-in-out infinite;
        }

        .art-ring-two {
          width: 235px;
          height: 235px;
          top: -2px;
          right: -25px;
          animation: elan-ring-breathe 8s 500ms ease-in-out infinite;
        }

        .art-ring-three {
          width: 270px;
          height: 270px;
          bottom: 15%;
          left: 12%;
          border-color: rgba(255, 255, 255, 0.6);
          animation: elan-ring-breathe 10s 300ms ease-in-out infinite;
        }

        .art-ring-four {
          width: 195px;
          height: 195px;
          bottom: 19%;
          left: 17%;
          border-color: rgba(255, 255, 255, 0.6);
          animation: elan-ring-breathe 10s 800ms ease-in-out infinite;
        }

        .art-orb {
          animation: elan-float 7s ease-in-out infinite;
          will-change: transform;
        }

        .art-flower {
          animation: elan-flower-turn 30s linear infinite;
          transition: color 500ms ease;
        }

        .art-orb:hover .art-flower {
          color: #555941;
        }

        .animate-error {
          animation: elan-error-enter 300ms ease both;
        }

        @keyframes elan-card-enter {
          from {
            opacity: 0;
            transform: translateY(22px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes elan-fade-up {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes elan-field-enter {
          from {
            opacity: 0;
            transform: translateY(9px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes elan-heading-enter {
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

        @keyframes elan-logo-enter {
          from {
            opacity: 0;
            transform: scale(0.8) rotate(-10deg);
          }
          to {
            opacity: 1;
            transform: scale(1) rotate(0);
          }
        }

        @keyframes elan-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-11px);
          }
        }

        @keyframes elan-drift-one {
          from {
            transform: translate(0, 0) scale(1);
          }
          to {
            transform: translate(55px, 45px) scale(1.12);
          }
        }

        @keyframes elan-drift-two {
          from {
            transform: translate(0, 0) scale(1);
          }
          to {
            transform: translate(-45px, -35px) scale(1.1);
          }
        }

        @keyframes elan-slow-rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes elan-flower-turn {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes elan-ring-breathe {
          0%, 100% {
            opacity: 0.65;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.035);
          }
        }

        @keyframes elan-error-enter {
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
          .elan-account *,
          .elan-account *::before,
          .elan-account *::after {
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