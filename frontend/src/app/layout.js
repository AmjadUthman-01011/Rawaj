import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";

export const metadata = {
  title: "RAWAJ — Contemporary Menswear",
  description: "Contemporary menswear defined by timeless tailoring and natural textiles.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Playfair:ital,opsz,wght@0,5..1200,400..600;1,5..1200,400..600&family=Poppins:wght@300;400;500;600&family=Spline+Sans+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet" />
      </head>
      <AuthProvider>
        <CartProvider>
            <body>{children}</body>
          </CartProvider>
      </AuthProvider>
    </html>
  );
}
