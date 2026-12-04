"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Package,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  ChevronDown,
  ChevronLeft,
  ArrowUpRight,
  Menu,
  RefreshCw,
  X,
  UserRound,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

const navigation = [
  { id: "dashboard", label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { id: "orders", label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { id: "customers", label: "Customers", href: "/admin/customers", icon: Users },
  { id: "products", label: "Products", href: "/admin/products", icon: Package },
  { id: "analytics", label: "Analytics", href: "/admin/analytics", icon: ChartNoAxesCombined },
  { id: "settings", label: "Settings", href: "/admin/settings", icon: Settings },
];

function initials(name = "Admin") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function DashboardLayout({
  admin,
  title = "Dashboard",
  activePage = "dashboard",
  onRefresh,
  refreshing = false,
  children,
}) {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [logoutPassword, setLogoutPassword] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    function handleClickOutside(event) {
      if (!event.target.closest("[data-profile-menu]")) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileMenuOpen(false);

        if (!logoutLoading) {
          setLogoutOpen(false);
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [logoutLoading]);

  const openLogout = () => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
    setLogoutPassword("");
    setLogoutError("");
    setShowPassword(false);
    setLogoutOpen(true);
  };

  const closeLogout = () => {
    if (logoutLoading) return;

    setLogoutOpen(false);
    setLogoutPassword("");
    setLogoutError("");
    setShowPassword(false);
  };

  const confirmLogout = async (event) => {
    event.preventDefault();

    if (!logoutPassword || logoutLoading) return;

    setLogoutLoading(true);
    setLogoutError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          password: logoutPassword,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        setLogoutError(
          data?.message || "Unable to log out. Please try again."
        );
        return;
      }

      setLogoutOpen(false);
      router.push("/account");
      router.refresh();
    } catch {
      setLogoutError("Something went wrong. Please try again.");
    } finally {
      setLogoutLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F9FC] text-[#293943]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden h-screen flex-col border-r border-[#E3EBF0] bg-white transition-all duration-300 lg:flex ${
          sidebarOpen ? "w-[250px]" : "w-[84px]"
        }`}
      >
        <div className="border-b border-[#EDF2F5]">
          <div
            className={`flex items-center px-4 py-5 ${
              sidebarOpen
                ? "justify-between gap-3"
                : "flex-col justify-center gap-4 px-0"
            }`}
          >
            {sidebarOpen ? (
              <>
                <Link
                  href="/admin"
                  title="Élan Administration"
                  className="min-w-0"
                >
                  <p className="font-serif text-[29px] leading-none tracking-wide text-[#293943]">
                    Élan
                  </p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#91A0AA]">
                    Administration
                  </p>
                </Link>

                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Collapse sidebar"
                  aria-expanded={sidebarOpen}
                  title="Collapse sidebar"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#6689A3] transition hover:bg-[#EDF4F8]"
                >
                  <ChevronLeft size={19} strokeWidth={1.8} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Expand sidebar"
                  aria-expanded={sidebarOpen}
                  title="Expand sidebar"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#6689A3] transition hover:bg-[#EDF4F8]"
                >
                  <Menu size={19} strokeWidth={1.8} />
                </button>

                <Link
                  href="/admin"
                  title="Élan Administration"
                  className="font-serif text-[27px] leading-none text-[#293943]"
                >
                  É.
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className={`pt-8 ${sidebarOpen ? "px-4" : "px-3"}`}>
            {sidebarOpen && (
              <p className="mb-4 px-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#A0ADB6]">
                Workspace
              </p>
            )}

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = item.id === activePage;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    title={!sidebarOpen ? item.label : undefined}
                    className={`flex items-center rounded-xl py-3.5 text-xs font-medium transition ${
                      sidebarOpen
                        ? "gap-3 px-3.5"
                        : "justify-center px-0"
                    } ${
                      active
                        ? "bg-[#6F91AA] text-white shadow-sm"
                        : "text-[#788994] hover:bg-[#F0F5F8] hover:text-[#293943]"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.7} />
                    {sidebarOpen && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div
          className={`mt-auto border-t border-[#EDF2F5] ${
            sidebarOpen ? "p-4" : "p-3"
          }`}
        >
          <div
            title={!sidebarOpen ? admin?.name || "Administrator" : undefined}
            className={`mb-3 flex items-center rounded-xl bg-[#F3F7FA] ${
              sidebarOpen ? "gap-3 p-3" : "justify-center p-2"
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E3EDF4] font-serif text-sm text-[#6689A3]">
              {initials(admin?.name)}
            </div>

            {sidebarOpen && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#354650]">
                  {admin?.name || "Administrator"}
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-wider text-[#91A0AA]">
                  Administrator
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={openLogout}
            title={!sidebarOpen ? "Logout" : undefined}
            className={`flex w-full items-center rounded-xl py-3 text-xs font-medium text-[#B6534B] transition hover:bg-[#FBEFEE] ${
              sidebarOpen ? "gap-3 px-3.5" : "justify-center px-0"
            }`}
          >
            <LogOut size={17} strokeWidth={1.7} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <div
        className={`min-h-screen transition-[margin] duration-300 ${
          sidebarOpen ? "lg:ml-[250px]" : "lg:ml-[84px]"
        }`}
      >
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E3EBF0] bg-[#F5F9FC]/95 px-5 backdrop-blur-md sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((current) => !current)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E3EBF0] bg-white text-[#788994] lg:hidden"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>

            <div className="min-w-0">
              <p className="hidden text-[9px] font-semibold uppercase tracking-[0.22em] text-[#91A0AA] sm:block">
                Élan administration
              </p>

              <h1 className="mt-1 truncate font-serif text-lg text-[#293943] md:text-2xl">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={onRefresh}
              disabled={!onRefresh || refreshing}
              className="flex h-9 items-center gap-2 rounded-lg border border-[#E3EBF0] bg-white px-3 text-[10px] font-medium text-[#6689A3] transition hover:bg-[#EDF4F8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={13}
                className={refreshing ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">
                {refreshing ? "Refreshing" : "Refresh"}
              </span>
            </button>

            <Link
              href="/"
              className="hidden text-[10px] font-semibold uppercase tracking-wider text-[#6689A3] transition hover:underline sm:block"
            >
              View website
            </Link>

            <div className="relative" data-profile-menu>
              <button
                type="button"
                onClick={() => setProfileOpen((current) => !current)}
                aria-expanded={profileOpen}
                aria-label="Open admin profile menu"
                className="flex items-center gap-3 rounded-2xl border border-[#E3EBF0] bg-white px-2.5 py-2 transition hover:border-[#C5D7E3] hover:bg-[#FCFDFE]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3EDF4] text-xs font-semibold text-[#6689A3]">
                  {initials(admin?.name)}
                </div>

                <div className="hidden min-w-0 text-left sm:block">
                  <p className="max-w-[145px] truncate text-xs font-semibold text-[#354650]">
                    {admin?.name || "Administrator"}
                  </p>

                  <p className="mt-1 text-[9px] uppercase tracking-wider text-[#91A0AA]">
                    Administrator
                  </p>
                </div>

                <ChevronDown
                  size={14}
                  className={`mr-1 text-[#91A0AA] transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[260px] overflow-hidden rounded-2xl border border-[#E3EBF0] bg-white shadow-xl">
                  <div className="border-b border-[#EDF2F5] px-5 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E3EDF4] font-serif text-sm text-[#6689A3]">
                        {initials(admin?.name)}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#354650]">
                          {admin?.name || "Administrator"}
                        </p>

                        <p className="mt-1 truncate text-[10px] text-[#91A0AA]">
                          {admin?.email || "Admin account"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EDF4F8] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#6689A3]">
                      <ShieldCheck size={12} />
                      Administrator
                    </div>
                  </div>

                  <div className="p-2">
                    <Link
                      href="/account/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-xs text-[#64747E] transition hover:bg-[#F0F5F8]"
                    >
                      <UserRound size={16} className="text-[#6689A3]" />
                      Account settings
                      <ArrowUpRight
                        size={13}
                        className="ml-auto text-[#A0ADB6]"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={openLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium text-[#B6534B] transition hover:bg-[#FBEFEE]"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {mobileMenuOpen && (
          <div className="border-b border-[#E3EBF0] bg-white px-5 py-4 lg:hidden">
            <div className="mb-4 flex items-center gap-3 border-b border-[#EDF2F5] pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E3EDF4] font-serif text-sm text-[#6689A3]">
                {initials(admin?.name)}
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#354650]">
                  {admin?.name || "Administrator"}
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-wider text-[#91A0AA]">
                  Administrator
                </p>
              </div>
            </div>

            <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = item.id === activePage;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-3 text-xs transition ${
                      active
                        ? "bg-[#6F91AA] text-white"
                        : "bg-[#F3F7FA] text-[#6689A3] hover:bg-[#EAF2F7]"
                    }`}
                  >
                    <Icon size={15} />
                    {item.label}
                  </Link>
                );
              })}

              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-[#E3EBF0] px-3 py-2.5 text-sm font-semibold text-[#6689A3] transition hover:bg-[#F5F9FC] md:hidden"
              >
                <ArrowUpRight size={15} />
                View website
              </Link>

              <button
                type="button"
                onClick={openLogout}
                className="flex items-center gap-2 rounded-lg bg-[#FBEFEE] px-3 py-3 text-xs font-medium text-[#B6534B]"
              >
                <LogOut size={15} />
                Logout
              </button>
            </nav>
          </div>
        )}

        <div className="px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
          {children}

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3EBF0] pt-5 text-[10px] text-[#A0ADB6]">
            <p>Élan Administration</p>
            <p>Store data powered by MongoDB</p>
          </footer>
        </div>
      </div>

      {logoutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1D2B33]/45 px-5 py-8 backdrop-blur-[3px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#E3EBF0] bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#EDF2F5] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBEFEE] text-[#B6534B]">
                  <LockKeyhole size={20} strokeWidth={1.7} />
                </div>

                <div>
                  <h2
                    id="logout-title"
                    className="font-serif text-xl text-[#293943]"
                  >
                    Confirm logout
                  </h2>
                  <p className="mt-1 text-[11px] text-[#91A0AA]">
                    Verify your identity to continue
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeLogout}
                disabled={logoutLoading}
                aria-label="Close logout dialog"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#91A0AA] transition hover:bg-[#F0F5F8] hover:text-[#293943] disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={confirmLogout} className="px-6 py-6">
              <p className="text-sm leading-6 text-[#64747E]">
                Enter your current admin password to securely log out of your
                Élan administration account.
              </p>

              <label
                htmlFor="logout-password"
                className="mb-2 mt-6 block text-[11px] font-semibold text-[#354650]"
              >
                Current password
              </label>

              <div className="relative">
                <input
                  id="logout-password"
                  type={showPassword ? "text" : "password"}
                  value={logoutPassword}
                  onChange={(event) => {
                    setLogoutPassword(event.target.value);
                    setLogoutError("");
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  autoFocus
                  disabled={logoutLoading}
                  className="h-12 w-full rounded-xl border border-[#DCE6EC] bg-[#FAFCFD] px-4 pr-12 text-sm text-[#293943] outline-none transition placeholder:text-[#A0ADB6] focus:border-[#6F91AA] focus:ring-2 focus:ring-[#6F91AA]/15 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#91A0AA] transition hover:text-[#6689A3]"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {logoutError && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg bg-[#FBEFEE] px-3 py-2.5 text-xs leading-5 text-[#B6534B]"
                >
                  {logoutError}
                </p>
              )}

              <div className="mt-7 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeLogout}
                  disabled={logoutLoading}
                  className="h-10 rounded-xl border border-[#E3EBF0] px-4 text-xs font-medium text-[#64747E] transition hover:bg-[#F5F9FC] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={!logoutPassword || logoutLoading}
                  className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#6F91AA] px-5 text-xs font-semibold text-white transition hover:bg-[#5E8099] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {logoutLoading ? (
                    <>
                      <LoaderCircle size={15} className="animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <LogOut size={15} />
                      Confirm logout
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}