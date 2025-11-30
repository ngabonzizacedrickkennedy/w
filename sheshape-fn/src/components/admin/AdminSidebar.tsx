"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Crown } from "lucide-react";
import { Home } from "lucide-react";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  Utensils,
  Package,
  ShoppingBag,
  FileText,
  Settings,
  BarChart,
  ChevronLeft,
  ChevronRight,
  UserCog,
  ShieldAlert,
  User,
  FilePlus,
  Heart,
  MessageSquare,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";

const adminNavigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Programs", href: "/admin/programs", icon: Dumbbell },
  { name: "Nutrition Plans", href: "/admin/nutrition", icon: Utensils },
  { name: "Products", href: "/admin/products", icon: Package },
   { name: "Authority Request", href: "/admin/authority-requests", icon: Shield },
   { name: "Messages", href: "/admin/messages", icon: MessageSquare },
  { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { name: 'Company Settings', href: '/admin/company-settings', icon: Settings },
  { name: "Blog", href: "/admin/blog", icon: FileText },
  { name: "Home Settings", href: "/admin/home-settings", icon: Home },
  { name: 'Payment Methods', href: '/admin/payment-methods', icon: CreditCard },
  { name: "Subscription Plans", href: "/admin/subscription-plans", icon: Crown },
  { name: "About", href: "/admin/about", icon: FileText },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

// Trainer navigation for when trainers access admin routes
const trainerNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Programs", href: "/my-programs", icon: Dumbbell },
  { name: "Profile", href: "/profile", icon: User },
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "My Clients", href: "/my-clients", icon: Users },
  { name: "Create Program", href: "/create-program", icon: FilePlus },
];

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  // CRITICAL FIX: If user is a trainer, show trainer navigation even in admin layout
  // This maintains trainer dashboard context when they access admin features
  const navigation =
    user?.role === "TRAINER" ? trainerNavigation : adminNavigation;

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

              {/* Admin tools section - only show for actual admins */}
              {user?.role === "ADMIN" && (
                <>
                  <li className="pt-3 pb-1">
                    {!collapsed && (
                      <p className="px-3 text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                        Tools
                      </p>
                    )}
                    {collapsed && <hr className="mx-2 my-2 border-neutral-300 dark:border-neutral-700" />}
                  </li>
                  <li>
                    <Link
                      href="/admin/permissions"
                      className={cn(
                        "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        pathname === "/admin/permissions"
                          ? "bg-primary/10 text-primary dark:text-primary-400"
                          : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-primary dark:hover:text-primary-400"
                      )}
                    >
                      <ShieldAlert
                        className={cn(
                          "h-5 w-5",
                          collapsed ? "mx-auto" : "mr-3"
                        )}
                      />
                      {!collapsed && <span>Permissions</span>}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/users"
                      className={cn(
                        "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        pathname === "/admin/users"
                          ? "bg-primary/10 text-primary dark:text-primary-400"
                          : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-primary dark:hover:text-primary-400"
                      )}
                    >
                      <UserCog
                        className={cn(
                          "h-5 w-5",
                          collapsed ? "mx-auto" : "mr-3"
                        )}
                      />
                      {!collapsed && <span>User Management</span>}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>

          {/* User info */}
          <div className="border-t dark:border-neutral-800 p-3">
            <Link
              href="/profile"
              className="flex items-center rounded-md px-3 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-primary dark:hover:text-primary-400 transition-colors"
            >
              <div className="relative h-8 w-8 rounded-full bg-primary/10 dark:bg-primary/20 overflow-hidden">
                {user?.profile?.profilePictureUrl ? (
                  <Image
                    src={user.profile.profilePictureUrl}
                    alt={user.username}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <User className="h-5 w-5 absolute inset-1.5 text-primary" />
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
                    {user?.role === "TRAINER" ? "Trainer" : "Admin"}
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