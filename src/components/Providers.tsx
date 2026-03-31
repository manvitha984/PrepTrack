"use client";

import React from "react";
import { ProblemsProvider } from "@/context/ProblemsContext";
import { ToastHost } from "@/components/ToastHost";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ProblemsProvider>
      {children}
      <ToastHost />
    </ProblemsProvider>
  );
}