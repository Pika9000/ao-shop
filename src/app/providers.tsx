"use client";

import { SessionProvider } from "next-auth/react";
import { FavoriteProvider } from "@/contexts/FavoriteContext";
import { CartProvider } from "@/contexts/CartContext";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <FavoriteProvider>
        <CartProvider>
          {children}
        </CartProvider>
      </FavoriteProvider>
    </SessionProvider>
  );
}
