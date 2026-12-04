"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  LogOut,
  UserRound,
  CheckCircle2,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();

  const deleteButtonRef = useRef(null);
  const deletePasswordRef = useRef(null);
  const deleteModalRef = useRef(null);
  const deleteModalWasOpen = useRef(false);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accountError, setAccountError] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focusedField, setFocusedField] = useState("");

  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [focusedDeleteField, setFocusedDeleteField] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteError, setDeleteError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (!active) return;

        if (response.status === 401) {
          router.replace("/account");
          return;
        }

        if (!response.ok) {
          setAccountError(true);
          return;
        }

        const data = await response.json();

        if (!active) return;

        if (data.success && data.user) {
          setUser(data.user);
          setAccountError(false);
        } else {
          setAccountError(true);
        }
      } catch {
        if (active) setAccountError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAccount();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!showDeleteModal) return;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !deletingAccount) {
        closeDeleteModal();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showDeleteModal, deletingAccount]);

  useEffect(() => {
    if (!showDeleteModal) {
      if (deleteModalWasOpen.current) {
        deleteModalWasOpen.current = false;
        deleteButtonRef.current?.focus();
      }

      return;
    }

    deleteModalWasOpen.current = true;
    deletePasswordRef.current?.focus();

    function handleTabKey(event) {
      if (event.key !== "Tab") return;

      const modal = deleteModalRef.current;
      if (!modal) return;

      const focusable = modal.querySelectorAll(
        'button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
      );

      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (!modal.contains(activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleTabKey);

    return () => {
      document.removeEventListener("keydown", handleTabKey);
    };
  }, [showDeleteModal]);

  function closeDeleteModal() {
    if (deletingAccount) return;

    setShowDeleteModal(false);
    setDeletePassword("");
    setShowDeletePassword(false);
    setDeleteConfirmation("");
    setFocusedDeleteField("");
    setDeleteMessage("");
    setDeleteError(false);
  }

  async function handlePasswordChange(event) {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError(false);

    if (newPassword !== confirmPassword) {
      setPasswordError(true);
      setPasswordMessage("Your new passwords don't match.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(true);
      setPasswordMessage(
        "Your new password must be at least 8 characters."
      );
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError(true);
      setPasswordMessage(
        "Choose a password different from your current one."
      );
      return;
    }

    setSavingPassword(true);

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setPasswordError(true);
        setPasswordMessage(
          data.message || "Couldn't update your password. Please try again."
        );

        if (response.status === 401) {
          router.replace("/account");
        }

        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFocusedField("");
      setPasswordMessage("Your password has been updated successfully.");
    } catch {
      setPasswordError(true);
      setPasswordMessage("Something went wrong. Please try again.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setLoggingOut(false);
        window.alert("Couldn't log you out. Please try again.");
        return;
      }

      window.dispatchEvent(new Event("elan-session-changed"));
      router.replace("/account");
      router.refresh();
    } catch {
      setLoggingOut(false);
      window.alert("Something went wrong. Please try again.");
    }
  }

  async function handleDeleteAccount(event) {
    event.preventDefault();
    setDeleteMessage("");
    setDeleteError(false);

    if (deleteConfirmation !== "DELETE") {
      setDeleteError(true);
      setDeleteMessage('Please type "DELETE" exactly as shown.');
      return;
    }

    if (!deletePassword) {
      setDeleteError(true);
      setDeleteMessage("Enter your current password to continue.");
      return;
    }

    setDeletingAccount(true);

    try {
      const response = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: deletePassword,
          confirmation: deleteConfirmation,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setDeleteError(true);
        setDeleteMessage(
          data.message || "Couldn't delete your account. Please try again."
        );

        if (response.status === 401) {
          setShowDeleteModal(false);
          window.dispatchEvent(new Event("elan-session-changed"));
          router.replace("/account");
          router.refresh();
        }

        return;
      }

      setShowDeleteModal(false);
      setUser(null);
      window.dispatchEvent(new Event("elan-session-changed"));
      router.replace("/account");
      router.refresh();
    } catch {
      setDeleteError(true);
      setDeleteMessage("Something went wrong. Please try again.");
    } finally {
      setDeletingAccount(false);
    }
  }

  const labelClass =
    "mb-2 block font-['Poppins',sans-serif] text-[10px] font-normal tracking-[1px] text-[#77746E]";

  const iconButtonClass =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#77746E] transition-colors duration-200 hover:bg-[#F4F3EF] hover:text-[#292725]";

  const passwordFields = [
    {
      id: "currentPassword",
      label: "CURRENT PASSWORD",
      placeholder: "Enter your current password",
      value: currentPassword,
      setter: setCurrentPassword,
      visible: showCurrent,
      toggle: () => setShowCurrent(!showCurrent),
      autoComplete: "current-password",
    },
    {
      id: "newPassword",
      label: "NEW PASSWORD",
      placeholder: "Choose a new password",
      value: newPassword,
      setter: setNewPassword,
      visible: showNew,
      toggle: () => setShowNew(!showNew),
      autoComplete: "new-password",
    },
    {
      id: "confirmPassword",
      label: "CONFIRM NEW PASSWORD",
      placeholder: "Enter your new password again",
      value: confirmPassword,
      setter: setConfirmPassword,
      visible: showConfirm,
      toggle: () => setShowConfirm(!showConfirm),
      autoComplete: "new-password",
    },
  ];

  if (loading) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center bg-[#F4F3EF] px-4">
        <div className="h-6 w-6 animate-spin rounded-full border border-black/15 border-t-[#292725]" />
      </main>
    );
  }

  if (accountError && !user) {
    return (
      <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 bg-[#F4F3EF] px-4 text-center text-[#292725]">
        <h1 className="font-[Georgia,serif] text-2xl">
          Unable to load your account
        </h1>

        <p className="max-w-sm font-['Poppins',sans-serif] text-sm leading-6 text-[#77746E]">
          Something went wrong while loading your account. Please try again.
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="border border-[#292725] px-5 py-3 font-['Poppins',sans-serif] text-[10px] tracking-[1px] transition-colors hover:bg-[#292725] hover:text-white"
        >
          TRY AGAIN
        </button>
      </main>
    );
  }

  if (!user) return null;

  return (
    <>
      <main className="min-h-screen overflow-x-clip bg-[#F4F3EF] px-4 py-8 text-[#292725] sm:px-6 sm:py-12 md:px-8 md:py-14 lg:px-12 lg:py-16">
        <div className="mx-auto w-full max-w-[1100px]">
          <div className="grid grid-cols-1 items-stretch gap-8 sm:gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 xl:gap-16">
            <section className="flex min-w-0 flex-col">
              <header className="mb-7 flex items-center justify-between gap-4 border-b border-[#D8D5CF] pb-5 sm:mb-9 sm:pb-6">
                <h1 className="font-[Georgia,serif] text-[32px] font-normal leading-tight tracking-normal sm:text-[38px] md:text-[42px]">
                  My Account
                </h1>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8D5CF] font-['Poppins',sans-serif] text-sm font-light sm:h-11 sm:w-11">
                  {user.name.trim().charAt(0).toUpperCase()}
                </span>
              </header>

              <div className="mb-5 flex items-center gap-3 sm:mb-6">
                <UserRound
                  size={18}
                  strokeWidth={1.3}
                  className="shrink-0 text-[#77746E]"
                />
                <h2 className="font-[Georgia,serif] text-[22px] font-normal tracking-normal sm:text-2xl">
                  Account details
                </h2>
              </div>

              <div className="border-y border-[#D8D5CF] bg-white/60 px-4 sm:px-6">
                <div className="py-5 sm:py-6">
                  <p className={labelClass}>FULL NAME</p>
                  <p className="break-words font-['Poppins',sans-serif] text-sm font-normal tracking-normal">
                    {user.name}
                  </p>
                </div>

                <div className="border-t border-[#D8D5CF] py-5 sm:py-6">
                  <p className={labelClass}>EMAIL ADDRESS</p>
                  <p className="break-all font-['Poppins',sans-serif] text-[13px] font-normal tracking-normal sm:text-sm">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col items-start gap-3 sm:mt-8">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex min-h-11 items-center justify-center gap-3 border border-[#292725] px-5 py-3 font-['Poppins',sans-serif] text-[10px] font-normal tracking-[1px] transition-colors duration-300 hover:bg-[#292725] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:px-6"
                >
                  <LogOut size={15} strokeWidth={1.4} />
                  {loggingOut ? "LOGGING OUT..." : "LOG OUT"}
                  {!loggingOut && (
                    <ArrowRight size={14} strokeWidth={1.4} />
                  )}
                </button>

                <p className="max-w-sm font-['Poppins',sans-serif] text-xs leading-6 tracking-normal text-[#77746E]">
                  You can sign back in anytime using your email and password.
                </p>

                <div className="mt-5 w-full border-t border-[#D8D5CF] pt-5">
                  <button
                    ref={deleteButtonRef}
                    type="button"
                    onClick={() => {
                      setDeleteMessage("");
                      setDeleteError(false);
                      setShowDeleteModal(true);
                    }}
                    className="inline-flex min-h-11 items-center justify-center gap-3 border border-[#9A514B] px-5 py-3 font-['Poppins',sans-serif] text-[10px] font-normal tracking-[1px] text-[#9A514B] transition-colors duration-300 hover:bg-[#9A514B] hover:text-white sm:px-6"
                  >
                    <Trash2 size={15} strokeWidth={1.4} />
                    DELETE ACCOUNT
                    <ArrowRight size={14} strokeWidth={1.4} />
                  </button>

                  <p className="mt-3 max-w-sm font-['Poppins',sans-serif] text-xs leading-6 tracking-normal text-[#77746E]">
                    Permanently remove your account and its login access.
                  </p>
                </div>
              </div>
            </section>

            <section className="min-w-0 self-stretch border border-[#E2DFD8] bg-white p-5 shadow-[0_8px_35px_rgba(41,39,37,0.025)] sm:p-7 md:p-8 lg:p-7 xl:p-9">
              <div className="mb-7 flex items-center gap-4 border-b border-[#EAE7E1] pb-6 sm:mb-8 sm:gap-5 sm:pb-7">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F4F3EF] sm:h-12 sm:w-12">
                  <LockKeyhole
                    size={18}
                    strokeWidth={1.3}
                    className="text-[#77746E]"
                  />
                </span>

                <div className="min-w-0">
                  <h2 className="font-[Georgia,serif] text-[25px] font-normal leading-tight tracking-normal sm:text-[29px]">
                    Change password
                  </h2>
                  <p className="mt-2 font-['Poppins',sans-serif] text-xs leading-5 tracking-normal text-[#77746E] sm:text-[13px] sm:leading-6">
                    A little refresh for your account security.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handlePasswordChange}
                className="space-y-5 sm:space-y-6"
              >
                {passwordFields.map((field, index) => {
                  const floating =
                    focusedField === field.id || field.value.length > 0;

                  return (
                    <div key={field.id} className="relative pt-2">
                      <div
                        className={`relative flex min-w-0 items-center rounded-md border bg-white px-3 transition-all duration-200 sm:px-4 ${
                          focusedField === field.id
                            ? "border-[#A7A196] ring-2 ring-[#D8D5CF]/30"
                            : "border-[#E2DFD8]"
                        }`}
                      >
                        <label
                          htmlFor={field.id}
                          className={`absolute left-3 z-10 bg-white px-1 font-['Poppins',sans-serif] font-normal transition-all duration-200 sm:left-4 ${
                            floating
                              ? "-top-[7px] text-[9px] tracking-[0.8px] text-[#77746E]"
                              : "top-1/2 -translate-y-1/2 text-[12px] tracking-normal text-[#AAA69F]"
                          }`}
                        >
                          {floating ? field.label : field.placeholder}
                        </label>

                        <input
                          id={field.id}
                          type={field.visible ? "text" : "password"}
                          autoComplete={field.autoComplete}
                          required
                          maxLength={72}
                          minLength={index > 0 ? 8 : undefined}
                          value={field.value}
                          onFocus={() => setFocusedField(field.id)}
                          onBlur={() => setFocusedField("")}
                          onChange={(event) =>
                            field.setter(event.target.value)
                          }
                          className="min-w-0 w-full bg-transparent py-[17px] font-['Poppins',sans-serif] text-[13px] font-normal tracking-normal text-[#292725] outline-none"
                        />

                        <button
                          type="button"
                          aria-label={
                            field.visible ? "Hide password" : "Show password"
                          }
                          onClick={field.toggle}
                          className={iconButtonClass}
                        >
                          {field.visible ? (
                            <EyeOff size={17} strokeWidth={1.4} />
                          ) : (
                            <Eye size={17} strokeWidth={1.4} />
                          )}
                        </button>
                      </div>

                      {index === 1 && (
                        <p className="mt-2 font-['Poppins',sans-serif] text-[11px] leading-5 tracking-normal text-[#918D85]">
                          Use at least 8 characters.
                        </p>
                      )}
                    </div>
                  );
                })}

                {passwordMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`flex items-start gap-2 rounded-md px-3 py-3 font-['Poppins',sans-serif] text-xs leading-5 tracking-normal ${
                      passwordError
                        ? "border border-red-200 bg-red-50 text-red-700"
                        : "border border-[#DDE2D3] bg-[#F5F7F1] text-[#586348]"
                    }`}
                  >
                    {!passwordError && (
                      <CheckCircle2
                        size={15}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0"
                      />
                    )}
                    <span>{passwordMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-[#292725] px-4 py-4 font-['Poppins',sans-serif] text-[10px] font-normal tracking-[1px] text-white transition-colors duration-300 hover:bg-[#49473F] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[50px]"
                >
                  {savingPassword
                    ? "UPDATING PASSWORD..."
                    : "UPDATE PASSWORD"}
                  {!savingPassword && (
                    <ArrowRight size={15} strokeWidth={1.4} />
                  )}
                </button>
              </form>
            </section>
          </div>
        </div>
      </main>

      {showDeleteModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#292725]/45 px-4 py-6 backdrop-blur-[3px] sm:px-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteModal();
            }
          }}
        >
          <section
            ref={deleteModalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            aria-describedby="delete-account-description"
            className="my-auto w-full max-w-[460px] border border-[#E2DFD8] bg-[#FCFBF9] p-5 shadow-[0_20px_80px_rgba(0,0,0,0.16)] sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F6EAE7] text-[#9A514B]">
                <AlertTriangle size={21} strokeWidth={1.4} />
              </span>

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deletingAccount}
                aria-label="Close delete account dialog"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#77746E] transition-colors hover:bg-[#F0EDE7] hover:text-[#292725] disabled:opacity-50"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <p className="mb-2 font-['Poppins',sans-serif] text-[10px] tracking-[1px] text-[#9A514B]">
              ACCOUNT DELETION
            </p>

            <h2
              id="delete-account-title"
              className="font-[Georgia,serif] text-[30px] font-normal leading-tight sm:text-[34px]"
            >
              Are you absolutely sure?
            </h2>

            <p
              id="delete-account-description"
              className="mt-3 font-['Poppins',sans-serif] text-[13px] leading-6 text-[#77746E]"
            >
              You're about to permanently delete your Élan account. You won't
              be able to sign in with this account again. This action cannot
              be undone.
            </p>

            <form
              onSubmit={handleDeleteAccount}
              className="mt-7 space-y-5"
            >
              <div className="relative pt-2">
                <div
                  className={`relative flex min-w-0 items-center rounded-md border bg-white px-3 transition-all duration-200 sm:px-4 ${
                    focusedDeleteField === "deletePassword"
                      ? "border-[#A7A196] ring-2 ring-[#D8D5CF]/30"
                      : "border-[#E2DFD8]"
                  }`}
                >
                  <label
                    htmlFor="deleteAccountPassword"
                    className={`absolute left-3 z-10 bg-white px-1 font-['Poppins',sans-serif] font-normal transition-all duration-200 sm:left-4 ${
                      focusedDeleteField === "deletePassword" ||
                      deletePassword.length > 0
                        ? "-top-[7px] text-[9px] tracking-[0.8px] text-[#77746E]"
                        : "top-1/2 -translate-y-1/2 text-[12px] tracking-normal text-[#AAA69F]"
                    }`}
                  >
                    {focusedDeleteField === "deletePassword" ||
                    deletePassword.length > 0
                      ? "CURRENT PASSWORD"
                      : "Enter your password"}
                  </label>

                  <input
                    ref={deletePasswordRef}
                    id="deleteAccountPassword"
                    type={showDeletePassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    maxLength={72}
                    value={deletePassword}
                    onFocus={() =>
                      setFocusedDeleteField("deletePassword")
                    }
                    onBlur={() => setFocusedDeleteField("")}
                    onChange={(event) =>
                      setDeletePassword(event.target.value)
                    }
                    className="min-w-0 w-full bg-transparent py-[17px] font-['Poppins',sans-serif] text-[13px] font-normal text-[#292725] outline-none"
                  />

                  <button
                    type="button"
                    aria-label={
                      showDeletePassword ? "Hide password" : "Show password"
                    }
                    onClick={() =>
                      setShowDeletePassword(!showDeletePassword)
                    }
                    className={iconButtonClass}
                  >
                    {showDeletePassword ? (
                      <EyeOff size={17} strokeWidth={1.4} />
                    ) : (
                      <Eye size={17} strokeWidth={1.4} />
                    )}
                  </button>
                </div>
              </div>

              <div className="relative pt-2">
                <div
                  className={`relative flex min-w-0 items-center rounded-md border bg-white px-3 transition-all duration-200 sm:px-4 ${
                    focusedDeleteField === "deleteConfirmation"
                      ? "border-[#A7A196] ring-2 ring-[#D8D5CF]/30"
                      : "border-[#E2DFD8]"
                  }`}
                >
                  <label
                    htmlFor="deleteConfirmation"
                    className={`absolute left-3 z-10 bg-white px-1 font-['Poppins',sans-serif] font-normal transition-all duration-200 sm:left-4 ${
                      focusedDeleteField === "deleteConfirmation" ||
                      deleteConfirmation.length > 0
                        ? "-top-[7px] text-[9px] tracking-[0.8px] text-[#77746E]"
                        : "top-1/2 -translate-y-1/2 text-[12px] tracking-normal text-[#AAA69F]"
                    }`}
                  >
                    {focusedDeleteField === "deleteConfirmation" ||
                    deleteConfirmation.length > 0
                      ? "TYPE DELETE TO CONFIRM"
                      : "DELETE"}
                  </label>

                  <input
                    id="deleteConfirmation"
                    type="text"
                    autoComplete="off"
                    required
                    value={deleteConfirmation}
                    onFocus={() =>
                      setFocusedDeleteField("deleteConfirmation")
                    }
                    onBlur={() => setFocusedDeleteField("")}
                    onChange={(event) =>
                      setDeleteConfirmation(event.target.value)
                    }
                    className="min-w-0 w-full bg-transparent py-[17px] font-['Poppins',sans-serif] text-[13px] font-normal tracking-[1px] text-[#292725] outline-none"
                  />
                </div>
              </div>

              {deleteMessage && (
                <p
                  role="alert"
                  className={`font-['Poppins',sans-serif] text-xs leading-5 ${
                    deleteError ? "text-red-700" : "text-[#65704F]"
                  }`}
                >
                  {deleteMessage}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#EAE7E1] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={deletingAccount}
                  className="min-h-11 border border-[#D8D5CF] px-5 font-['Poppins',sans-serif] text-[10px] tracking-[1px] text-[#292725] transition-colors hover:bg-[#F0EDE7] disabled:opacity-50"
                >
                  CANCEL
                </button>

                <button
                  type="submit"
                  disabled={
                    deletingAccount ||
                    !deletePassword ||
                    deleteConfirmation !== "DELETE"
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#9A514B] px-5 font-['Poppins',sans-serif] text-[10px] tracking-[1px] text-white transition-colors hover:bg-[#78332E] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                  {deletingAccount
                    ? "DELETING ACCOUNT..."
                    : "DELETE MY ACCOUNT"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}