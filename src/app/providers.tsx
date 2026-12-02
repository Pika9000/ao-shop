"use client";

import { SessionProvider } from "next-auth/react";
import { FavoriteProvider } from "@/contexts/FavoriteContext";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <FavoriteProvider>
        {children}
      </FavoriteProvider>
    </SessionProvider>
  );
}
