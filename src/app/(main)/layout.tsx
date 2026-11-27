import './style.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';


export const metadata = {
  title: 'LUMEN',
  description: 'Cửa hàng áo thời trang Lumen',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>

        <Nav />
        {children}
        <Footer />
        </body>
    </html>
  );
}