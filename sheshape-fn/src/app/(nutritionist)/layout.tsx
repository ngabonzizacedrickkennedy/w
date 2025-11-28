// src/app/(nutritionist)/layout.tsx
"use client";

import { NutritionistSidebar } from "@/components/nutritionist/NutritionistSidebar";
import { NutritionistHeader } from "@/components/nutritionist/NutritionistHeader";
import { ScrollToTop } from "@/components/common/ScrollToTop";
import { RouteGuard } from "@/components/common/RouteGuard";
import { EnhancedCartProvider } from "@/context/EnhancedCartContext";

export default function NutritionistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard
      requireAuth={true}
      requireCompleteProfile={true}
      allowedRoles={["NUTRITIONIST", "ADMIN"]}
    >
      <EnhancedCartProvider>
        <div className="flex h-screen bg-neutral-50 dark:bg-neutral-950">
          <NutritionistSidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <NutritionistHeader />
            <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8 bg-neutral-50 dark:bg-neutral-950">
              {children}
            </main>
          </div>
          <ScrollToTop />
        </div>
      </EnhancedCartProvider>
    </RouteGuard>
  );
}