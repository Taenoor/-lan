import "./globals.css";
import { CartProvider } from "./Components/Cart/CartContext";
import SiteLayout from "./Components/SiteLayout";
import DisclaimerNotice from "./Components/DisclaimerNotice";

export const metadata = {
  title: "Élan",
  description: "Élan Fragrances",
  icons: {
    icon: "/Site/Favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <SiteLayout>{children}</SiteLayout>
          <DisclaimerNotice />
        </CartProvider>
      </body>
    </html>
  );
}