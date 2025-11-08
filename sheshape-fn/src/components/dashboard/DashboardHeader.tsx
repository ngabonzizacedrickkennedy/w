"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useEnhancedCart } from "@/context/EnhancedCartContext";
import { EnhancedCartDrawer } from "@/components/cart/EnhancedCartDrawer";
import { NotificationDropdown } from "@/components/common/NotificationDropdown";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import {
  Search,
  ShoppingCart,
  Menu,
  User,
  LogOut,
  Settings,
  HelpCircle,
  Grid,
  LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function DashboardHeader() {
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { totalItems } = useEnhancedCart();

  // Check if the user is an admin
  const isAdmin = user?.role === "ADMIN";

  // Utility to get page title from pathname
  const getPageTitle = () => {
    // Handle special cases
    if (pathname === "/dashboard") return "Dashboard";
    if (pathname === "/admin") return "Admin Dashboard";

    // For paths like /admin/users, /my-programs, etc.
    const parts = pathname.split("/");
    const lastPart = parts[parts.length - 1];

    // Convert kebab-case to Title Case and remove hyphens
    return lastPart
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <header className="border-b bg-white dark:bg-neutral-900 dark:border-neutral-800 p-4">
      <div className="flex items-center justify-between">
        {/* Page title */}
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 hidden md:block">
          {getPageTitle()}
        </h1>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Toggle mobile menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Right side with search, notifications, etc. */}
        <div className="flex items-center space-x-4">
          {/* Search input */}
          <div className="relative hidden md:block max-w-md">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-4 w-4 text-neutral-400 dark:text-neutral-500" />
            </div>
            <Input
              type="search"
              placeholder="Search..."
              className="pl-10 bg-neutral-50 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Cart button with drawer - using custom trigger */}
          <EnhancedCartDrawer>
            <button
              className="relative p-2 text-neutral-600 dark:text-neutral-400 hover:text-primary dark:hover:text-primary-400 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-primary rounded-full">
                  {totalItems}
                </span>
              )}
            </button>
          </EnhancedCartDrawer>

          {/* User notifications - Real notifications from backend */}
          <NotificationDropdown />

          {/* Quick actions */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-primary dark:hover:text-primary-400 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
                aria-label="Quick actions"
              >
                <Grid className="h-5 w-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Link href="/shop" className="flex items-center">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  <span>Shop</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link href="/settings" className="flex items-center">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link href="/help" className="flex items-center">
                  <HelpCircle className="mr-2 h-4 w-4" />
                  <span>Help Center</span>
                </Link>
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem>
                  <Link href="/admin" className="flex items-center">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    <span>Admin Portal</span>
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="relative h-9 w-9 rounded-full">
                {user?.profile?.profilePictureUrl ? (
                  <Image
                    src={user.profile.profilePictureUrl}
                    alt={user.username}
                    fill
                    className="rounded-full object-cover"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center">
                    <User className="h-5 w-5 text-neutral-500 dark:text-neutral-400" />
                  </div>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                {user?.profile?.firstName
                  ? `${user.profile.firstName} ${user.profile.lastName || ""}`
                  : user?.username}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}