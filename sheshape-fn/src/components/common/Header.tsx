"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useEnhancedCart } from "@/context/EnhancedCartContext";
import { EnhancedCartDrawer } from "@/components/cart/EnhancedCartDrawer";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Menu, X, User, LogOut, LayoutDashboard, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navigation = [
  { name: "Home", href: "/" },
  { name: "Programs", href: "/programs" },
  { name: "Nutrition", href: "/nutrition" },
  { name: "Trainers", href: "/trainers" },
  { name: "Blog", href: "/blog" },
  { name: "Shop", href: "/shop" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useEnhancedCart();

  // Check if the user is an admin
  const isAdmin = user?.role === "ADMIN";
  const isNutritionist = user?.role === "NUTRITIONIST";

  // Track scroll position
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        {
          "bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md shadow-sm": isScrolled,
          "bg-transparent": !isScrolled,
        }
      )}
    >
      <nav className="container-custom mx-auto flex items-center justify-between py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="relative w-10 h-10">
            <Image
              src="/logo.svg"
              alt="SheShape Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <span className="font-cursive text-2xl text-primary dark:text-primary-400">SheShape</span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden md:flex md:items-center md:space-x-8">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary dark:hover:text-primary-400",
                {
                  "text-primary dark:text-primary-400 font-semibold": pathname === item.href,
                  "text-neutral-700 dark:text-neutral-300": pathname !== item.href,
                }
              )}
            >
              {item.name}
            </Link>
          ))}
        </div>

        {/* Right side - theme toggle, auth/cart */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Cart button with drawer */}
          <EnhancedCartDrawer>
            <button
              className="relative p-2 text-neutral-700 dark:text-neutral-300 hover:text-primary dark:hover:text-primary-400"
              aria-label="Shopping Cart"
            >
              <ShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-primary rounded-full">
                  {totalItems}
                </span>
              )}
            </button>
          </EnhancedCartDrawer>

          {/* Auth buttons or user menu */}
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full"
                >
                  {user?.profile?.profilePictureUrl ? (
                    <Image
                      src={user.profile.profilePictureUrl}
                      alt={user.username}
                      fill
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full flex items-center justify-center">
                      <User size={20} />
                    </div>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
  <DropdownMenuLabel>
    {user?.profile?.firstName
      ? `${user.profile.firstName} ${user.profile.lastName || ""}`
      : user?.username}
  </DropdownMenuLabel>
  <DropdownMenuSeparator />
  
  {/* Admin - Only show Admin Portal and Logout */}
  {isAdmin ? (
    <>
      <DropdownMenuItem asChild>
        <Link href="/admin">
          <LayoutDashboard className="mr-2 h-4 w-4" />
          <span>Admin Portal</span>
        </Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={logout}>
        <LogOut className="mr-2 h-4 w-4" />
        <span>Logout</span>
      </DropdownMenuItem>
    </>
  ) : (
    <>
      {/* Non-Admin Users - Show Dashboard, Profile, Settings */}
      <DropdownMenuItem asChild>
        <Link href={isNutritionist ? "/nutritionist/dashboard" : "/dashboard"}>
          <LayoutDashboard className="mr-2 h-4 w-4" />
          <span>Dashboard</span>
        </Link>
      </DropdownMenuItem>
      
      {/* Profile and Settings - Hidden for Nutritionist */}
      {!isNutritionist && (
        <>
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
        </>
      )}
      
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={logout}>
        <LogOut className="mr-2 h-4 w-4" />
        <span>Logout</span>
      </DropdownMenuItem>
    </>
  )}
</DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Sign Up</Link>
              </Button>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-neutral-700 dark:text-neutral-300 hover:text-primary dark:hover:text-primary-400"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-neutral-900 border-t dark:border-neutral-800"
          >
            <div className="container-custom mx-auto py-4 space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "block px-4 py-2 text-sm font-medium rounded-md transition-colors",
                    {
                      "bg-primary text-white": pathname === item.href,
                      "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800":
                        pathname !== item.href,
                    }
                  )}
                >
                  {item.name}
                </Link>
              ))}

              {!isAuthenticated && (
                <>
                  <div className="pt-2 pb-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      asChild
                    >
                      <Link href="/login">Login</Link>
                    </Button>
                  </div>
                  <div>
                    <Button size="sm" className="w-full" asChild>
                      <Link href="/register">Sign Up</Link>
                    </Button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}