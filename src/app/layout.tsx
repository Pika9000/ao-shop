import "./globals.css";
import { Providers } from "@/components/Providers";
import { CartProvider } from "@/components/CartContext";

export const metadata = {
  title: "LUMEN",
  description: "Cửa hàng áo thời trang Lumen",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>
        <Providers>
          <CartProvider>{children}</CartProvider>
        </Providers>
      </body>
    </html>
  );
}
