import "./style.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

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
    <div className="main-layout">
      <div className="sticky-nav">
        <Nav />
      </div>

      <main>{children}</main>

      <Footer />
    </div>
  );
}
