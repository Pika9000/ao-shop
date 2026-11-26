import "./style.css";
import Nav from "@/components/Nav";

export const metadata = {
  title: "LUMEN",
  description: "Cửa hàng áo thời trang Lumen",
};

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Nav />
      {children}
    </>
  );
}
