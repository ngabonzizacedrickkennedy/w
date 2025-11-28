// src/components/nutritionist/NutritionistSidebar.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CalendarPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Utensils,
  User,
  ShoppingBag,
  Heart,
  Settings,
  ChevronLeft,
  ChevronRight,
  FileText,
  FilePlus,
  Apple,
  ClipboardList,
  TrendingUp,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";

const nutritionistNavigation = [
  { name: "Dashboard", href: "/nutritionist/dashboard", icon: LayoutDashboard },
  { name: "My Plans", href: "/nutritionist/plans", icon: Utensils },
  { name: "Create Plan", href: "/nutritionist/plans/create", icon: FilePlus },
  { name: "My Clients", href: "/nutritionist/clients", icon: Users },
  { name: "Client Biography", href: "/nutritionist/client-biography", icon: FileText },
  { name: "Meal Library", href: "/nutritionist/meals", icon: Apple },
  { name: "Plan Meals", href: "/nutritionist/plan-meals", icon: CalendarPlus },
  { name: "Manipulate Meals", href: "/nutritionist/manipulate-meals", icon: ClipboardList },
  { name: 'Payment Methods', href: '/nutritionist/payment-methods', icon: CreditCard },
  { name: "Analytics", href: "/nutritionist/analytics", icon: TrendingUp },
];
export function NutritionistSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  // Check if we're on mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);
    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  // Collapse sidebar by default on mobile
  useEffect(() => {
    setCollapsed(isMobile);
  }, [isMobile]);

  return (
    <>
      {/* Mobile overlay when sidebar is open */}
      {isMobile && !collapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-30"
          onClick={() => setCollapsed(true)}
        />
      )}

      <AnimatePresence initial={false}>
        <motion.aside
          className={cn(
            "fixed md:relative z-40 h-full flex flex-col border-r bg-white dark:bg-neutral-900 dark:border-neutral-800 transition-all duration-300",
            collapsed ? "w-16" : "w-64"
          )}
          initial={false}
          animate={{
            width: collapsed ? 64 : 256,
            x: isMobile && collapsed ? -256 : 0,
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {/* Logo and collapse button */}
          <div
            className={cn(
              "flex items-center justify-between p-4 border-b dark:border-neutral-800",
              collapsed && "justify-center"
            )}
          >
            {!collapsed && (
              <Link href="/nutritionist/dashboard" className="flex items-center gap-2">
                <div className="relative w-8 h-8">
                  <Image
                    src="/logo.svg"
                    alt="sheShape Logo"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  sheShape
                </span>
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(!collapsed)}
              className={cn(
                "hover:bg-neutral-100 dark:hover:bg-neutral-800",
                collapsed && "mx-auto"
              )}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* User info */}
          {!collapsed && user && (
            <div className="p-4 border-b dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-white font-semibold">
                  {user.username?.charAt(0).toUpperCase() || "N"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.username}</p>
                  <p className="text-xs text-neutral-500 flex items-center gap-1">
                    <Utensils className="h-3 w-3" />
                    Nutritionist
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {nutritionistNavigation.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                        isActive
                          ? "bg-primary/10 text-primary dark:bg-primary/20"
                          : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800",
                        collapsed && "justify-center px-2"
                      )}
                      title={collapsed ? item.name : undefined}
                      onClick={() => {
                        if (isMobile) {
                          setCollapsed(true);
                        }
                      }}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5 flex-shrink-0",
                          isActive && "text-primary"
                        )}
                      />
                      {!collapsed && <span>{item.name}</span>}
                      {!collapsed && isActive && (
                        <motion.div
                          layoutId="activeIndicator"
                          className="ml-auto w-1 h-5 bg-primary rounded-full"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          {!collapsed && (
            <div className="p-4 border-t dark:border-neutral-800">
              <div className="text-xs text-neutral-500 text-center">
                <p>© 2024 sheShape</p>
                <p className="mt-1">Nutrition Platform</p>
              </div>
            </div>
          )}
        </motion.aside>
      </AnimatePresence>
    </>
  );
}