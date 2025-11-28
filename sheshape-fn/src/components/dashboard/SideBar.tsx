// src/components/dashboard/SideBar.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { MessageSquare } from "lucide-react";
import { Calendar } from "lucide-react";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Dumbbell,
  Utensils,
  User,
  Users,
  ShoppingBag,
  Heart,
  Settings,
  ChevronLeft,
  ChevronRight,
  FilePlus,
  Package,
  FileText,
  PlayCircle,
  Video,
  CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";

const userNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Programs", href: "/my-programs", icon: Dumbbell },
  { name: "Continue Watching", href: "/continue-watching", icon: PlayCircle },
  { name: "Watch Live", href: "/watch-live", icon: Video },
  { name: "My Nutrition", href: "/my-nutrition", icon: Utensils },
  { name: "Meals", href: "/meals", icon: Utensils },
  { name: "Today's Plan", href: "/daily-meals", icon: Calendar },
  { name: "Feedback", href: "/feedback", icon: MessageSquare },
  { name: "Profile", href: "/profile", icon: User },
  { name: "Orders", href: "/orders", icon: ShoppingBag },
  { name: "Favorites", href: "/favorites", icon: Heart },
  { name: 'Payment Accounts', href: '/payment-accounts', icon: CreditCard },
  { name: "Settings", href: "/settings", icon: Settings },
];

const trainerNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Programs", href: "/my-programs", icon: Dumbbell },
  { name: "Sessions", href: "/trainer/sessions", icon: Video },
   { name: "Go Live", href: "/trainer/live", icon: Video },
  { name: "Profile", href: "/profile", icon: User },
  { name: "Settings", href: "/settings", icon: Settings },
  { name: 'Payment Methods', href: '/trainer/payment-methods', icon: CreditCard },
  { name: "My Clients", href: "/my-clients", icon: Users },
  { name: "Create Program", href: "/create-program", icon: FilePlus },
];

const nutritionistNavigation = [
  { name: "Dashboard", href: "/nutritionist/dashboard", icon: LayoutDashboard },
  { name: "My Plans", href: "/nutritionist/plans", icon: Utensils },
  { name: "Create Plan", href: "/nutritionist/plans/create", icon: FilePlus },
  { name: "My Clients", href: "/nutritionist/clients", icon: Users },
  { name: "Profile", href: "/profile", icon: User },  
  { name: "Settings", href: "/settings", icon: Settings },
];

const adminNavigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Programs", href: "/admin/programs", icon: Dumbbell },
  { name: "Nutrition Plans", href: "/admin/nutrition", icon: Utensils },
  { name: "Products", href: "/admin/products", icon: Package },
   
  { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { name: "Blog", href: "/admin/blog", icon: FileText },
  { name: "Home Settings", href: "/admin/home-settings", icon: Home },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  // CRITICAL FIX: Trainers always see trainer navigation, even when accessing admin routes
  // This ensures trainers maintain their dashboard context regardless of which features they use
  const navigation =
    user?.role === "TRAINER"
      ? trainerNavigation
      : user?.role === "ADMIN"
      ? adminNavigation
      : user?.role === "NUTRITIONIST"
      ? nutritionistNavigation
      : userNavigation;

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
            x: isMobile && collapsed ? -64 : 0,
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {/* Logo and collapse button */}
          <div className="flex items-center justify-between p-4 border-b dark:border-neutral-800">
            <Link href="/" className="flex items-center space-x-2">
              <div className="relative w-8 h-8">
                <Image
                  src="/logo.svg"
                  alt="SheShape Logo"
                  fill
                  className="object-contain"
                />
              </div>
              {!collapsed && (
                <span className="font-cursive text-xl text-primary">
                  SheShape
                </span>
              )}
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(!collapsed)}
              className="md:flex hidden"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Navigation items */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-2">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      pathname === item.href
                        ? "bg-primary/10 text-primary dark:text-primary-400"
                        : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-primary dark:hover:text-primary-400"
                    )}
                  >
                    <item.icon
                      className={cn("h-5 w-5", collapsed ? "mx-auto" : "mr-3")}
                    />
                    {!collapsed && <span>{item.name}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* User profile shortcut */}
          <div className="border-t dark:border-neutral-800 p-3">
            <Link
              href="/profile"
              className="flex items-center rounded-md px-3 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-primary dark:hover:text-primary-400 transition-colors"
            >
              <div className="relative h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                {user?.profile?.profilePictureUrl ? (
                  <Image
                    src={user.profile.profilePictureUrl}
                    alt={user.username}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <User className="h-5 w-5 absolute inset-1.5 text-neutral-600 dark:text-neutral-400" />
                )}
              </div>
              {!collapsed && (
                <div className="ml-3 truncate">
                  <p className="truncate font-medium">
                    {user?.profile?.firstName
                      ? `${user.profile.firstName} ${
                          user.profile.lastName || ""
                        }`
                      : user?.username}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                    {user?.email}
                  </p>
                </div>
              )}
            </Link>
          </div>
        </motion.aside>
      </AnimatePresence>
    </>
  );
}