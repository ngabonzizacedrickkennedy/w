// src/app/cart/layout.tsx
import { EnhancedCartProvider } from "@/context/EnhancedCartContext";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <EnhancedCartProvider>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">{children}</main>
        <Footer />
      </div>
    </EnhancedCartProvider>
  );
}
