"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar/navbar";
import CartPanel from "./Cart/CartPanel";
import Footer from "./Footer/Footer";
import { Clock } from "lucide-react";

function isOutsideSupportHours(start, end, timezone) {
  const now = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const hours = Number(now.find((part) => part.type === "hour")?.value);
  const minutes = Number(now.find((part) => part.type === "minute")?.value);

  const currentTime = hours * 60 + minutes;

  const [startHours, startMinutes] = start.split(":").map(Number);
  const [endHours, endMinutes] = end.split(":").map(Number);

  const startTime = startHours * 60 + startMinutes;
  const endTime = endHours * 60 + endMinutes;

  if (startTime === endTime) return false;

  if (startTime < endTime) {
    return currentTime < startTime || currentTime >= endTime;
  }

  return currentTime < startTime && currentTime >= endTime;
}

function formatTime(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default function SiteLayout({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  const [noticeVisible, setNoticeVisible] = useState(false);
  const [supportSettings, setSupportSettings] = useState(null);

  useEffect(() => {
    if (isAdmin) return;

    async function checkSupportHours() {
      try {
        const response = await fetch("/api/storefront/settings", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load support settings.");
        }

        const settings = data.settings;

        setSupportSettings(settings);

        if (
          settings.afterHoursNotice &&
          isOutsideSupportHours(
            settings.supportStart || "09:00",
            settings.supportEnd || "17:00",
            settings.supportTimezone || "Asia/Karachi"
          )
        ) {
          setNoticeVisible(true);
        }
      } catch (error) {
        console.error("Support hours check error:", error);
      }
    }

    checkSupportHours();
  }, [isAdmin]);

  useEffect(() => {
    if (!noticeVisible) return;

    function preventEscape(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
      }
    }

    window.addEventListener("keydown", preventEscape, true);

    return () => {
      window.removeEventListener("keydown", preventEscape, true);
    };
  }, [noticeVisible]);

  if (isAdmin) {
    return children;
  }

  return (
    <>
      <Navbar />
      {children}
      <CartPanel />
      <Footer />

      {noticeVisible && supportSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#292725]/45 px-5 py-8 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-notice-title"
            className="w-full max-w-[460px] rounded-2xl border border-[#E8E4DC] bg-[#F9F8F4] p-7 shadow-2xl sm:p-9"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#EAE6DE] bg-[#F0EEE7] text-[#777568]">
              <Clock size={25} strokeWidth={1.6} />
            </div>

            <p className="mt-6 text-center text-[10px] font-medium tracking-[0.18em] text-[#858174]">
              ÉLAN CUSTOMER CARE
            </p>

            <h2
              id="support-notice-title"
              className="mt-3 text-center font-serif text-2xl text-[#292725] sm:text-3xl"
            >
              We're currently outside support hours.
            </h2>

            <p className="mt-4 text-center text-sm leading-7 text-[#77746C]">
              Our customer care team is available from{" "}
              <strong className="font-semibold text-[#45433D]">
                {formatTime(supportSettings.supportStart || "09:00")}
              </strong>{" "}
              to{" "}
              <strong className="font-semibold text-[#45433D]">
                {formatTime(supportSettings.supportEnd || "17:00")} PKT
              </strong>
              . You can still browse our collection and place your orders at
              any time. Orders placed outside support hours will be processed
              during the next support window.
            </p>

            <button
              type="button"
              onClick={() => setNoticeVisible(false)}
              className="mt-7 w-full rounded-xl bg-[#292725] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.12em] text-white transition duration-300 hover:bg-[#44413D]"
            >
              Okay
            </button>
          </div>
        </div>
      )}
    </>
  );
}