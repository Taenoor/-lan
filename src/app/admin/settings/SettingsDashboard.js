"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "../DashboardLayout";
import {
  Store,
  SlidersHorizontal,
  ShieldCheck,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Save,
  ChevronRight,
  Bell,
  RefreshCw,
  MessageCircle,
  Clock,
  Globe,
  Crown,
  Search,
  UserPlus,
  UserMinus,
  ArrowRightLeft,
  AlertTriangle,
  KeyRound,
  ChevronDown,
} from "lucide-react";

const sections = [
  {
    id: "store",
    label: "Store profile",
    description: "Manage your store information and contact details.",
    icon: Store,
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Customize your store preferences.",
    icon: SlidersHorizontal,
  },
  {
    id: "team",
    label: "Team & access",
    description: "Manage administrators and account permissions.",
    icon: ShieldCheck,
  },
];

function formatTime(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
}

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function SettingsCard({ title, description, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm md:p-7">
      <div className="mb-7 flex items-center gap-3">
        <div className="rounded-xl bg-[#E3EBF0] p-3 text-[#6F91AA]">
          <Icon size={20} />
        </div>
        <div>
          <h3 className="text-base font-semibold text-[#293943]">{title}</h3>
          <p className="mt-1 text-xs text-[#82939E]">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({ label, icon: Icon, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium text-[#647783]">
        {label}
      </span>
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82939E]"
          />
        )}
        <input
          {...props}
          className={`w-full rounded-xl border border-[#E3EBF0] bg-[#F8FAFB] px-4 py-3 text-sm text-[#293943] outline-none transition placeholder:text-[#A9B7C0] focus:border-[#6F91AA] ${
            Icon ? "pl-11" : ""
          }`}
        />
      </div>
    </label>
  );
}

function SaveButton({ saving, onClick, description }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3EBF0] bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm font-semibold text-[#293943]">Save changes</p>
        <p className="mt-1 text-xs text-[#82939E]">{description}</p>
      </div>
      <button
        onClick={onClick}
        disabled={saving}
        className="flex items-center gap-2 rounded-xl bg-[#6F91AA] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#587B96] disabled:opacity-50"
      >
        <Save size={15} />
        {saving ? "Saving..." : "Save changes"}
      </button>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F91AA] focus-visible:ring-offset-2 ${
        checked ? "bg-[#6F91AA]" : "bg-[#D5DEE4]"
      }`}
    >
      <span
        className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-in-out ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function SettingsDashboard({ admin }) {
  const [activeSection, setActiveSection] = useState("store");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [instagram, setInstagram] = useState("");
  const [pinterest, setPinterest] = useState("");

  const [supportStart, setSupportStart] = useState("09:00");
  const [supportEnd, setSupportEnd] = useState("17:00");
  const [afterHoursNotice, setAfterHoursNotice] = useState(true);

  const [notifications, setNotifications] = useState(true);
  const [notifyNewRegistrations, setNotifyNewRegistrations] = useState(true);
  const [notifyNewOrders, setNotifyNewOrders] = useState(true);
  const [notifyAccountDeletions, setNotifyAccountDeletions] = useState(true);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const [teamMembers, setTeamMembers] = useState([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamSearch, setTeamSearch] = useState("");
  const [teamActionLoading, setTeamActionLoading] = useState("");
  const [teamMessage, setTeamMessage] = useState("");
  const [teamMessageType, setTeamMessageType] = useState("success");

  const [replacementId, setReplacementId] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ownerConfirmation, setOwnerConfirmation] = useState("");
  const [transferOpen, setTransferOpen] = useState(false);

  const active = sections.find(
    (section) => section.id === activeSection
  );

  const currentMember = teamMembers.find(
    (member) => member.id === admin?.id
  );

  const isCurrentOwner = currentMember?.isOwner === true;

  const filteredMembers = teamMembers.filter((member) => {
    const search = teamSearch.toLowerCase();

    return (
      member.name?.toLowerCase().includes(search) ||
      member.email?.toLowerCase().includes(search)
    );
  });

  async function loadSettings() {
    try {
      const response = await fetch("/api/admin/settings", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load settings.");
      }

      const settings = data.settings;

      setEmail(settings.email || "");
      setPhone(settings.phone || "");
      setWhatsapp(settings.whatsapp || "");
      setAddress(settings.address || "");
      setInstagram(settings.instagram || "");
      setPinterest(settings.pinterest || "");
      setSupportStart(settings.supportStart || "09:00");
      setSupportEnd(settings.supportEnd || "17:00");
      setAfterHoursNotice(settings.afterHoursNotice ?? true);

      setNotifications(settings.notifications ?? true);
      setNotifyNewRegistrations(settings.notifyNewRegistrations ?? true);
      setNotifyNewOrders(settings.notifyNewOrders ?? true);
      setNotifyAccountDeletions(settings.notifyAccountDeletions ?? true);

      setMessage("");
    } catch (error) {
      setMessage(error.message || "Unable to load store settings.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function loadTeam() {
    setTeamLoading(true);
    setTeamMessage("");

    try {
      const response = await fetch("/api/admin/team", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load team members.");
      }

      setTeamMembers(data.members || []);
    } catch (error) {
      setTeamMessage(error.message || "Unable to load team members.");
      setTeamMessageType("error");
    } finally {
      setTeamLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (activeSection === "team") {
      loadTeam();
    }
  }, [activeSection]);

  async function handleRefresh() {
    setRefreshing(true);

    if (activeSection === "team") {
      await loadTeam();
    } else {
      await loadSettings();
    }

    setRefreshing(false);
  }

  async function handleSave() {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          phone,
          whatsapp,
          address,
          instagram,
          pinterest,
          supportStart,
          supportEnd,
          afterHoursNotice,
          notifications,
          notifyNewRegistrations,
          notifyNewOrders,
          notifyAccountDeletions,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save settings.");
      }

      const settings = data.settings;

      setEmail(settings.email || "");
      setPhone(settings.phone || "");
      setWhatsapp(settings.whatsapp || "");
      setAddress(settings.address || "");
      setInstagram(settings.instagram ?? instagram);
      setPinterest(settings.pinterest ?? pinterest);
      setSupportStart(settings.supportStart || "09:00");
      setSupportEnd(settings.supportEnd || "17:00");
      setAfterHoursNotice(settings.afterHoursNotice ?? true);

      setNotifications(settings.notifications ?? true);
      setNotifyNewRegistrations(settings.notifyNewRegistrations ?? true);
      setNotifyNewOrders(settings.notifyNewOrders ?? true);
      setNotifyAccountDeletions(settings.notifyAccountDeletions ?? true);

      setMessage("Your settings have been saved successfully.");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Something went wrong while saving.");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  async function handleTeamAction(action, targetUserId) {
    if (!targetUserId || teamActionLoading) return;

    const confirmationMessage =
      action === "promote"
        ? "Give this account administrator access?"
        : "Remove administrator access from this account?";

    if (!window.confirm(confirmationMessage)) return;

    setTeamActionLoading(targetUserId);
    setTeamMessage("");

    try {
      const response = await fetch("/api/admin/team", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          targetUserId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update account.");
      }

      setTeamMessage(data.message);
      setTeamMessageType("success");

      await loadTeam();
    } catch (error) {
      setTeamMessage(error.message || "Something went wrong.");
      setTeamMessageType("error");
    } finally {
      setTeamActionLoading("");
    }
  }

  async function handleOwnershipTransfer(event) {
    event.preventDefault();

    if (
      !replacementId ||
      !ownerPassword ||
      ownerConfirmation !== "TRANSFER"
    ) {
      setTeamMessage("Complete all ownership transfer fields correctly.");
      setTeamMessageType("error");
      return;
    }

    if (teamActionLoading) return;

    const confirmed = window.confirm(
      "This will transfer permanent store ownership, remove your administrator access, and log you out. Continue?"
    );

    if (!confirmed) return;

    setTeamActionLoading("transfer");
    setTeamMessage("");

    try {
      const response = await fetch("/api/admin/team", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "transferOwnership",
          targetUserId: replacementId,
          currentPassword: ownerPassword,
          confirmation: ownerConfirmation,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Ownership transfer failed.");
      }

      setOwnerPassword("");
      setOwnerConfirmation("");
      setReplacementId("");
      setTeamMessage(data.message);
      setTeamMessageType("success");

      await fetch("/api/auth/logout", {
        method: "POST",
      });

      window.location.href = "/account";
    } catch (error) {
      setTeamMessage(error.message || "Ownership transfer failed.");
      setTeamMessageType("error");
    } finally {
      setTeamActionLoading("");
    }
  }

  return (
    <DashboardLayout
      admin={admin}
      title="Settings"
      activePage="settings"
      onRefresh={handleRefresh}
      refreshing={refreshing || loading || teamLoading}
    >
      <div className="mx-auto max-w-[1500px] space-y-7">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-[#82939E]">
            STORE CONFIGURATION
          </p>
          <h2 className="mt-2 font-serif text-3xl text-[#293943] md:text-4xl">
            Store Settings
          </h2>
          <p className="mt-2 text-sm text-[#82939E]">
            Manage your store information, preferences and access.
          </p>
        </div>

        <section className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
          <div className="h-fit rounded-2xl border border-[#E3EBF0] bg-white p-3 shadow-sm">
            <p className="px-3 py-3 text-[10px] font-semibold tracking-[0.2em] text-[#82939E]">
              SETTINGS MENU
            </p>

            <nav className="space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                const selected = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    onClick={() => {
                      setActiveSection(section.id);
                      setMessage("");
                      setTeamMessage("");
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition ${
                      selected
                        ? "bg-[#6F91AA] text-white"
                        : "text-[#647783] hover:bg-[#F0F5F8] hover:text-[#293943]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={17} />
                      <span>
                        <span className="block text-sm font-medium">
                          {section.label}
                        </span>
                        <span
                          className={`mt-1 block text-[10px] ${
                            selected ? "text-white/75" : "text-[#82939E]"
                          }`}
                        >
                          {section.description}
                        </span>
                      </span>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="min-w-0 space-y-5">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-[#82939E]">
                CONFIGURATION
              </p>
              <h3 className="mt-2 font-serif text-2xl text-[#293943]">
                {active?.label}
              </h3>
              <p className="mt-1 text-xs text-[#82939E]">
                {active?.description}
              </p>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-[#E3EBF0] bg-white p-10 text-center">
                <RefreshCw
                  size={22}
                  className="mx-auto animate-spin text-[#6F91AA]"
                />
                <p className="mt-3 text-sm text-[#82939E]">
                  Loading your settings...
                </p>
              </div>
            ) : (
              <>
                {activeSection === "store" && (
                  <>
                    <SettingsCard
                      title="Contact information"
                      description="Your shop's customer support and contact details."
                      icon={Store}
                    >
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                          label="Contact email"
                          type="email"
                          icon={Mail}
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="Email address"
                        />

                        <Field
                          label="Phone number"
                          icon={Phone}
                          type="tel"
                          value={phone}
                          onChange={(event) => setPhone(event.target.value)}
                          placeholder="Phone number"
                        />

                        <Field
                          label="WhatsApp number"
                          icon={MessageCircle}
                          type="tel"
                          value={whatsapp}
                          onChange={(event) =>
                            setWhatsapp(event.target.value)
                          }
                          placeholder="WhatsApp number"
                        />

                        <Field
                          label="Store address"
                          icon={MapPin}
                          value={address}
                          onChange={(event) => setAddress(event.target.value)}
                          placeholder="Store address"
                        />
                      </div>
                    </SettingsCard>

                    <SettingsCard
                      title="Social media"
                      description="Manage the social links displayed on your website."
                      icon={Globe}
                    >
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                          label="Instagram URL"
                          type="url"
                          icon={Globe}
                          value={instagram}
                          onChange={(event) =>
                            setInstagram(event.target.value)
                          }
                          placeholder="https://instagram.com/yourbrand"
                        />

                        <Field
                          label="Pinterest URL"
                          type="url"
                          icon={Globe}
                          value={pinterest}
                          onChange={(event) =>
                            setPinterest(event.target.value)
                          }
                          placeholder="https://pinterest.com/yourbrand"
                        />
                      </div>

                      <div className="mt-5 rounded-xl bg-[#F0F5F8] p-4">
                        <p className="text-xs leading-6 text-[#647783]">
                          Your Instagram and Pinterest links will be used
                          throughout your website wherever social links are
                          displayed.
                        </p>
                      </div>
                    </SettingsCard>

                    <SettingsCard
                      title="Customer support hours"
                      description="Set the hours when your customer care team is available."
                      icon={Clock}
                    >
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                          label="Support opens at"
                          type="time"
                          value={supportStart}
                          onChange={(event) =>
                            setSupportStart(event.target.value)
                          }
                        />

                        <Field
                          label="Support closes at"
                          type="time"
                          value={supportEnd}
                          onChange={(event) =>
                            setSupportEnd(event.target.value)
                          }
                        />
                      </div>

                      <div className="mt-5 rounded-xl bg-[#F0F5F8] p-4">
                        <div className="flex items-start gap-3">
                          <Clock
                            size={18}
                            className="mt-0.5 shrink-0 text-[#6F91AA]"
                          />
                          <div>
                            <p className="text-sm font-medium text-[#293943]">
                              Pakistan Standard Time
                            </p>
                            <p className="mt-1 text-xs leading-6 text-[#647783]">
                              These hours use Pakistan time (PKT). Visitors
                              will see the correct support availability
                              regardless of their location.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#E3EBF0] pt-5">
                        <div>
                          <p className="text-sm font-medium text-[#293943]">
                            After-hours website notice
                          </p>
                          <p className="mt-1 max-w-md text-xs leading-5 text-[#82939E]">
                            Show visitors a notice when they open the website
                            outside your customer support hours.
                          </p>
                        </div>

                        <Toggle
                          checked={afterHoursNotice}
                          onChange={setAfterHoursNotice}
                        />
                      </div>

                      {afterHoursNotice && (
                        <div className="mt-5 rounded-xl border border-[#E3EBF0] bg-[#F8FAFB] p-4">
                          <p className="text-xs font-semibold text-[#587B96]">
                            CUSTOMER NOTICE PREVIEW
                          </p>
                          <p className="mt-2 text-sm font-semibold text-[#293943]">
                            We're currently outside support hours.
                          </p>
                          <p className="mt-2 text-xs leading-6 text-[#647783]">
                            Our customer care team is available from{" "}
                            <strong>
                              {formatTime(supportStart) || "9:00 AM"}
                            </strong>{" "}
                            to{" "}
                            <strong>
                              {formatTime(supportEnd) || "5:00 PM"} PKT
                            </strong>
                            . You can still browse our collection and place
                            your orders at any time. Orders placed outside
                            support hours will be processed during the next
                            support window.
                          </p>
                        </div>
                      )}
                    </SettingsCard>

                    <SaveButton
                      saving={saving}
                      onClick={handleSave}
                      description="Save your contact details, social links and customer support schedule."
                    />
                  </>
                )}

                {activeSection === "preferences" && (
                  <>
                    <SettingsCard
                      title="Email notifications"
                      description="Choose which store events should send an email to your admin contact address."
                      icon={Bell}
                    >
                      <div className="rounded-xl bg-[#F0F5F8] p-4">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-[#293943]">
                              Enable email notifications
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#82939E]">
                              Master switch for all admin event emails.
                            </p>
                          </div>

                          <Toggle
                            checked={notifications}
                            onChange={setNotifications}
                          />
                        </div>

                        <p className="mt-3 text-xs leading-5 text-[#647783]">
                          Notifications will be sent to the contact email
                          saved in Store Profile:
                          <strong className="ml-1 break-all text-[#587B96]">
                            {email || "No contact email added"}
                          </strong>
                        </p>
                      </div>

                      <div className="mt-6 divide-y divide-[#E3EBF0]">
                        <div className="flex items-center justify-between gap-4 py-5 first:pt-0">
                          <div>
                            <p className="text-sm font-medium text-[#293943]">
                              New customer registrations
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#82939E]">
                              Receive an email whenever a customer creates
                              an account.
                            </p>
                          </div>

                          <Toggle
                            checked={notifyNewRegistrations}
                            onChange={setNotifyNewRegistrations}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-4 py-5">
                          <div>
                            <p className="text-sm font-medium text-[#293943]">
                              New orders
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#82939E]">
                              Receive an email whenever a customer places
                              an order.
                            </p>
                          </div>

                          <Toggle
                            checked={notifyNewOrders}
                            onChange={setNotifyNewOrders}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-4 py-5 last:pb-0">
                          <div>
                            <p className="text-sm font-medium text-[#293943]">
                              Customer account deletions
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#82939E]">
                              Receive an email whenever a customer account
                              is deleted.
                            </p>
                          </div>

                          <Toggle
                            checked={notifyAccountDeletions}
                            onChange={setNotifyAccountDeletions}
                          />
                        </div>
                      </div>

                      {!email && (
                        <p className="mt-5 rounded-xl border border-[#E8C9C3] bg-[#FBF1EF] p-4 text-xs leading-5 text-[#A35D52]">
                          Add a contact email in Store Profile before
                          expecting notification emails.
                        </p>
                      )}
                    </SettingsCard>

                    <SaveButton
                      saving={saving}
                      onClick={handleSave}
                      description="Save your email notification preferences."
                    />
                  </>
                )}

                {activeSection === "team" && (
                  <>
                    <SettingsCard
                      title="Administrator account"
                      description="Your current administrator account and ownership status."
                      icon={UserRound}
                    >
                      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#F0F5F8] p-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E3EBF0] font-serif text-lg text-[#587B96]">
                          {initials(admin?.name)}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#293943]">
                            {admin?.name || "Administrator"}
                          </p>
                          <p className="mt-1 break-all text-xs text-[#82939E]">
                            {admin?.email}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="rounded-full bg-[#E3EBF0] px-3 py-1 text-[10px] font-medium text-[#587B96]">
                              Administrator
                            </span>

                            {isCurrentOwner && (
                              <span className="flex items-center gap-1 rounded-full bg-[#6F91AA] px-3 py-1 text-[10px] font-medium text-white">
                                <Crown size={11} />
                                Protected owner
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </SettingsCard>

                    <SettingsCard
                      title="Team management"
                      description="Manage customer and administrator permissions."
                      icon={ShieldCheck}
                    >
                      {teamLoading ? (
                        <div className="py-10 text-center">
                          <RefreshCw
                            size={22}
                            className="mx-auto animate-spin text-[#6F91AA]"
                          />
                          <p className="mt-3 text-sm text-[#82939E]">
                            Loading team members...
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="mb-5 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl bg-[#F0F5F8] p-4">
                              <p className="text-xs text-[#82939E]">
                                Total accounts
                              </p>
                              <p className="mt-2 text-2xl font-semibold text-[#293943]">
                                {teamMembers.length}
                              </p>
                            </div>

                            <div className="rounded-xl bg-[#F0F5F8] p-4">
                              <p className="text-xs text-[#82939E]">
                                Administrators
                              </p>
                              <p className="mt-2 text-2xl font-semibold text-[#293943]">
                                {teamMembers.filter(
                                  (member) => member.role === "admin"
                                ).length}
                              </p>
                            </div>
                          </div>

                          <div className="relative mb-5">
                            <Search
                              size={17}
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82939E]"
                            />
                            <input
                              type="search"
                              value={teamSearch}
                              onChange={(event) =>
                                setTeamSearch(event.target.value)
                              }
                              placeholder="Search by name or email..."
                              className="w-full rounded-xl border border-[#E3EBF0] bg-[#F8FAFB] py-3 pl-11 pr-4 text-sm text-[#293943] outline-none transition placeholder:text-[#A9B7C0] focus:border-[#6F91AA]"
                            />
                          </div>

                          <div className="space-y-3">
                            {filteredMembers.length === 0 ? (
                              <div className="rounded-xl border border-[#E3EBF0] p-6 text-center">
                                <ShieldCheck
                                  size={22}
                                  className="mx-auto text-[#82939E]"
                                />
                                <p className="mt-3 text-sm text-[#82939E]">
                                  No accounts found.
                                </p>
                              </div>
                            ) : (
                              filteredMembers.map((member) => {
                                const isSelf = member.id === admin?.id;
                                const isProtectedOwner = member.isOwner;
                                const isAdmin = member.role === "admin";

                                return (
                                  <div
                                    key={member.id}
                                    className="flex flex-col gap-4 rounded-xl border border-[#E3EBF0] bg-[#F8FAFB] p-4 sm:flex-row sm:items-center sm:justify-between"
                                  >
                                    <div className="flex min-w-0 items-center gap-3">
                                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E3EBF0] text-xs font-semibold text-[#587B96]">
                                        {initials(member.name)}
                                      </div>

                                      <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <p className="truncate text-sm font-semibold text-[#293943]">
                                            {member.name}
                                          </p>

                                          {isSelf && (
                                            <span className="rounded-full bg-[#E3EBF0] px-2 py-1 text-[9px] text-[#587B96]">
                                              YOU
                                            </span>
                                          )}
                                        </div>

                                        <p className="mt-1 break-all text-xs text-[#82939E]">
                                          {member.email}
                                        </p>

                                        <div className="mt-2 flex flex-wrap gap-2">
                                          <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                                              isAdmin
                                                ? "bg-[#E3EBF0] text-[#587B96]"
                                                : "bg-[#EDF1F3] text-[#82939E]"
                                            }`}
                                          >
                                            {isAdmin
                                              ? "Administrator"
                                              : "Customer"}
                                          </span>

                                          {isProtectedOwner && (
                                            <span className="flex items-center gap-1 rounded-full bg-[#6F91AA] px-2.5 py-1 text-[10px] font-medium text-white">
                                              <Crown size={10} />
                                              Protected owner
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {!isSelf && !isProtectedOwner && (
                                      <button
                                        type="button"
                                        disabled={Boolean(teamActionLoading)}
                                        onClick={() =>
                                          handleTeamAction(
                                            isAdmin ? "demote" : "promote",
                                            member.id
                                          )
                                        }
                                        className={`flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                          isAdmin
                                            ? "border border-[#E8C9C3] bg-white text-[#A35D52] hover:bg-[#FBF1EF]"
                                            : "bg-[#6F91AA] text-white hover:bg-[#587B96]"
                                        }`}
                                      >
                                        {teamActionLoading === member.id ? (
                                          <RefreshCw
                                            size={14}
                                            className="animate-spin"
                                          />
                                        ) : isAdmin ? (
                                          <UserMinus size={14} />
                                        ) : (
                                          <UserPlus size={14} />
                                        )}

                                        {isAdmin
                                          ? "Remove admin"
                                          : "Make admin"}
                                      </button>
                                    )}

                                    {isSelf && (
                                      <span className="text-[10px] text-[#82939E]">
                                        Your account
                                      </span>
                                    )}

                                    {isProtectedOwner && !isSelf && (
                                      <span className="text-[10px] text-[#587B96]">
                                        Protected account
                                      </span>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </>
                      )}
                    </SettingsCard>

                    {isCurrentOwner && (
                      <SettingsCard
                        title="Transfer store ownership"
                        description="Transfer permanent ownership to another account and step down as administrator."
                        icon={ArrowRightLeft}
                      >
                        <div className="rounded-xl border border-[#E8D9B9] bg-[#FBF8EF] p-4">
                          <div className="flex items-start gap-3">
                            <AlertTriangle
                              size={19}
                              className="mt-0.5 shrink-0 text-[#A17A37]"
                            />

                            <div>
                              <p className="text-sm font-semibold text-[#6F572D]">
                                This action cannot be casually reversed.
                              </p>

                              <p className="mt-2 text-xs leading-6 text-[#8B7855]">
                                The selected replacement will become the
                                protected owner. Your account will become a
                                regular customer account and you will be
                                logged out. This operation requires your
                                current password.
                              </p>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setTransferOpen(!transferOpen)}
                          className="mt-5 flex w-full items-center justify-between rounded-xl border border-[#E3EBF0] bg-[#F8FAFB] p-4 text-left transition hover:bg-[#F0F5F8]"
                        >
                          <span className="flex items-center gap-3">
                            <ArrowRightLeft
                              size={17}
                              className="text-[#6F91AA]"
                            />
                            <span>
                              <span className="block text-sm font-semibold text-[#293943]">
                                {transferOpen
                                  ? "Cancel ownership transfer"
                                  : "Start ownership transfer"}
                              </span>
                              <span className="mt-1 block text-xs text-[#82939E]">
                                Choose a replacement administrator.
                              </span>
                            </span>
                          </span>

                          <ChevronDown
                            size={17}
                            className={`text-[#82939E] transition ${
                              transferOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {transferOpen && (
                          <form
                            onSubmit={handleOwnershipTransfer}
                            className="mt-5 space-y-5 rounded-xl border border-[#E3EBF0] bg-[#F8FAFB] p-4"
                          >
                            <label className="block">
                              <span className="mb-2 block text-xs font-medium text-[#647783]">
                                Replacement owner
                              </span>

                              <select
                                required
                                value={replacementId}
                                onChange={(event) =>
                                  setReplacementId(event.target.value)
                                }
                                className="w-full rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
                              >
                                <option value="">Select an account</option>

                                {teamMembers
                                  .filter(
                                    (member) => member.id !== admin?.id
                                  )
                                  .map((member) => (
                                    <option
                                      key={member.id}
                                      value={member.id}
                                    >
                                      {member.name} ({member.email}) -{" "}
                                      {member.role}
                                    </option>
                                  ))}
                              </select>
                            </label>

                            <label className="block">
                              <span className="mb-2 block text-xs font-medium text-[#647783]">
                                Your current password
                              </span>

                              <div className="relative">
                                <KeyRound
                                  size={16}
                                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82939E]"
                                />

                                <input
                                  required
                                  type="password"
                                  autoComplete="current-password"
                                  value={ownerPassword}
                                  onChange={(event) =>
                                    setOwnerPassword(event.target.value)
                                  }
                                  placeholder="Enter your current password"
                                  className="w-full rounded-xl border border-[#E3EBF0] bg-white py-3 pl-11 pr-4 text-sm text-[#293943] outline-none placeholder:text-[#A9B7C0] focus:border-[#6F91AA]"
                                />
                              </div>
                            </label>

                            <label className="block">
                              <span className="mb-2 block text-xs font-medium text-[#647783]">
                                Type TRANSFER to confirm
                              </span>

                              <input
                                required
                                value={ownerConfirmation}
                                onChange={(event) =>
                                  setOwnerConfirmation(event.target.value)
                                }
                                placeholder="TRANSFER"
                                className="w-full rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none placeholder:text-[#A9B7C0] focus:border-[#6F91AA]"
                              />
                            </label>

                            <button
                              type="submit"
                              disabled={
                                teamActionLoading === "transfer" ||
                                !replacementId ||
                                !ownerPassword ||
                                ownerConfirmation !== "TRANSFER"
                              }
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A35D52] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#884A41] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {teamActionLoading === "transfer" ? (
                                <RefreshCw
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <ArrowRightLeft size={15} />
                              )}

                              {teamActionLoading === "transfer"
                                ? "Transferring ownership..."
                                : "Confirm ownership transfer"}
                            </button>
                          </form>
                        )}
                      </SettingsCard>
                    )}

                    <SettingsCard
                      title="Account security"
                      description="Important protections for your administration workspace."
                      icon={ShieldCheck}
                    >
                      <div className="space-y-5">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-[#293943]">
                              Protected owner account
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#82939E]">
                              The original owner cannot be demoted by another
                              administrator.
                            </p>
                          </div>

                          <span className="rounded-full bg-[#E3EBF0] px-3 py-1 text-[10px] font-medium text-[#587B96]">
                            Enabled
                          </span>
                        </div>

                        <div className="h-px bg-[#E3EBF0]" />

                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-[#293943]">
                              Last administrator protection
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#82939E]">
                              Prevents removing the final administrator.
                            </p>
                          </div>

                          <span className="rounded-full bg-[#E3EBF0] px-3 py-1 text-[10px] font-medium text-[#587B96]">
                            Enabled
                          </span>
                        </div>

                        <div className="h-px bg-[#E3EBF0]" />

                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-[#293943]">
                              Server-side permission checks
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#82939E]">
                              Administrator permissions are checked against
                              the database.
                            </p>
                          </div>

                          <span className="rounded-full bg-[#E3EBF0] px-3 py-1 text-[10px] font-medium text-[#587B96]">
                            Enabled
                          </span>
                        </div>
                      </div>
                    </SettingsCard>
                  </>
                )}
              </>
            )}

            {message && (
              <div
                className={`rounded-xl border p-4 text-xs ${
                  messageType === "error"
                    ? "border-[#E8C9C3] bg-[#FBF1EF] text-[#A35D52]"
                    : "border-[#D5E2EA] bg-[#F0F5F8] text-[#587B96]"
                }`}
              >
                {message}
              </div>
            )}

            {activeSection === "team" && teamMessage && (
              <div
                className={`rounded-xl border p-4 text-xs ${
                  teamMessageType === "error"
                    ? "border-[#E8C9C3] bg-[#FBF1EF] text-[#A35D52]"
                    : "border-[#D5E2EA] bg-[#F0F5F8] text-[#587B96]"
                }`}
              >
                {teamMessage}
              </div>
            )}
          </div>
        </section>

        <footer className="border-t border-[#E3EBF0] pt-5 text-center text-xs text-[#82939E]">
          ÉLAN Admin Settings
        </footer>
      </div>
    </DashboardLayout>
  );
}