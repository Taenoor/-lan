"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar/navbar";
import CartPanel from "./Cart/CartPanel";
import Footer from "./Footer/Footer";

export default function StoreChrome() {
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith("/admin");

  if (isAdminPage) return null;

  return (
    <>
      <Navbar />
      <CartPanel />
      <Footer />
    </>
  );
}