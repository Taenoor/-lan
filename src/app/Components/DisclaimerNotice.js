"use client";

import { useEffect, useState } from "react";
import { Flower2, X } from "lucide-react";

export default function DisclaimerNotice() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasSeenNotice = sessionStorage.getItem("elan-demo-notice");

    if (!hasSeenNotice) {
      setIsVisible(true);
    }
  }, []);

  const handleClose = () => {
    sessionStorage.setItem("elan-demo-notice", "seen");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/55 px-4 py-8 backdrop-blur-[5px]"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="elan-notice-title"
        className="relative my-auto w-full max-w-[510px] border border-[#d8d5ca] bg-[#f8f7f2] px-7 py-10 shadow-[0_25px_80px_rgba(0,0,0,0.2)] sm:px-12 sm:py-12"
      >
        <div className="absolute left-0 top-0 h-[3px] w-full bg-[#34362a]" />

        <div className="flex flex-col items-center text-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#d9d8ca] text-[#687052]">
            <Flower2 size={23} strokeWidth={1.2} />
          </div>

          <span className="text-[9px] font-medium tracking-[0.3em] text-[#858577]">
            ÉLAN · IMPORTANT NOTICE
          </span>

          <h2
            id="elan-notice-title"
            className="mt-5 font-serif text-[32px] font-normal tracking-wide text-[#34362a] sm:text-[37px]"
          >
            A Note About Élan
          </h2>

          <div className="my-6 h-px w-12 bg-[#b8b8a5]" />

          <p className="text-[13px] font-light leading-[2] tracking-wide text-[#626255] sm:text-[14px]">
            Welcome to Élan. This website is a fictional e-commerce
            demonstration created for portfolio and educational purposes.
            It is not an operating fragrance brand, and no real products
            are offered for sale.
          </p>

          <p className="mt-4 text-[13px] font-light leading-[2] tracking-wide text-[#626255] sm:text-[14px]">
            All product names, descriptions, imagery, and brand elements
            are presented for demonstration purposes only.
          </p>

          <p className="mt-5 font-serif text-[15px] italic text-[#687052]">
            Thank you for exploring this project.
          </p>

          <button
            type="button"
            onClick={handleClose}
            className="mt-9 w-full bg-[#34362a] px-6 py-[17px] text-[10px] font-medium tracking-[0.23em] text-white transition-all duration-500 hover:bg-[#687052]"
          >
            I UNDERSTAND
          </button>

          <span className="mt-5 text-[9px] tracking-[0.15em] text-[#99998b]">
            ÉLAN FRAGRANCES · PORTFOLIO PROJECT
          </span>
        </div>
      </div>
    </div>
  );
}