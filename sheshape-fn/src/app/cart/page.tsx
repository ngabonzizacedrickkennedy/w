// src/app/cart/page.tsx
// FIXED VERSION: Properly handles empty cart display after checkout
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useEnhancedCart } from "@/context/EnhancedCartContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShoppingCart,
  Package,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const {
    cart,
    isLoading,
    totalItems,
    totalPrice,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
  } = useEnhancedCart();

  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);
  const [removingItemId, setRemovingItemId] = useState<number | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearingCart, setIsClearingCart] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      toast.info("Please log in to view your cart");
      router.push("/login?redirect=/cart");
    }
  }, [isAuthenticated, router]);

  // CRITICAL FIX: Refresh cart on mount to ensure we have latest data
  useEffect(() => {
    if (isAuthenticated) {
      console.log("Cart page mounted, refreshing cart...");
      refreshCart();
    }
  }, [isAuthenticated, refreshCart]);

  // Handle quantity update
  const handleUpdateQuantity = async (
    productId: number,
    newQuantity: number
  ) => {
    if (newQuantity < 1) return;

    const item = cart?.items.find((i: any) => i.productId === productId);
    if (!item) return;

    // Check max quantity
    if (item.maxQuantity && newQuantity > item.maxQuantity) {
      toast.error(`Maximum quantity available is ${item.maxQuantity}`);
      return;
    }

    try {
      setUpdatingItemId(productId);
      await updateQuantity(productId, newQuantity);
    } catch (error) {
      console.error("Failed to update quantity:", error);
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Handle remove item
  const handleRemoveItem = async (productId: number) => {
    try {
      setRemovingItemId(productId);
      await removeItem(productId);
    } catch (error) {
      console.error("Failed to remove item:", error);
    } finally {
      setRemovingItemId(null);
    }
  };

  // Handle clear cart
  const handleClearCart = async () => {
    try {
      setIsClearingCart(true);
      await clearCart();
      setShowClearConfirm(false);
    } catch (error) {
      console.error("Failed to clear cart:", error);
    } finally {
      setIsClearingCart(false);
    }
  };

  // Loading state
  if (isLoading && !cart) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your cart...</p>
        </div>
      </div>
    );
  }

  // Empty cart state - CRITICAL FIX: Check both null cart and empty items array
  const isCartEmpty = !cart || !cart.items || cart.items.length === 0;

  if (isCartEmpty) {
    return (
      <div className="container mx-auto px-4 py-16">
        <Card className="max-w-md mx-auto text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <div className="rounded-full bg-muted p-6">
                <ShoppingCart className="h-12 w-12 text-muted-foreground" />
              </div>
            </div>
            <CardTitle className="text-2xl">Your Cart is Empty</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">
              Looks like you haven't added anything to your cart yet. Start
              shopping to find amazing products!
            </p>
            <Button asChild size="lg" className="w-full">
              <Link href="/shop">
                <ShoppingBag className="mr-2 h-5 w-5" />
                Continue Shopping
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Shopping Cart</h1>
            <p className="text-muted-foreground">
              {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
            </p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/shop">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Continue Shopping
            </Link>
          </Button>
        </div>
        <Separator />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {/* Clear Cart Button */}
          {cart.items.length > 0 && (
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowClearConfirm(true)}
                disabled={isLoading}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear Cart
              </Button>
            </div>
          )}

          {/* Cart Items List */}
          {cart.items.map((item: any) => {
            const isUpdating = updatingItemId === item.productId;
            const isRemoving = removingItemId === item.productId;
            const isItemLoading = isUpdating || isRemoving;

            return (
              <Card
                key={item.id}
                className={`relative ${
                  isItemLoading ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                {isItemLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10 rounded-lg">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                )}

                <CardContent className="p-6">
                  <div className="flex gap-6">
                    {/* Product Image */}
                    <div className="relative w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                      {item.productImage ? (
                        <Image
                          src={item.productImage}
                          alt={item.productName}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1 min-w-0 pr-4">
                          <Link
                            href={`/shop/${item.productId}`}
                            className="font-semibold text-lg hover:text-primary transition-colors line-clamp-2"
                          >
                            {item.productName}
                          </Link>
                          {item.productSku && (
                            <p className="text-sm text-muted-foreground mt-1">
                              SKU: {item.productSku}
                            </p>
                          )}
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveItem(item.productId)}
                          disabled={isLoading}
                          className="flex-shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Availability Badge */}
                      <div className="mb-4">
                        {item.isAvailable ? (
                          <Badge variant="outline" className="text-green-600">
                            In Stock
                          </Badge>
                        ) : (
                          <Badge variant="destructive">Out of Stock</Badge>
                        )}
                      </div>

                      {/* Quantity and Price */}
                      <div className="flex items-center justify-between">
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleUpdateQuantity(
                                item.productId,
                                item.quantity - 1
                              )
                            }
                            disabled={item.quantity <= 1 || isLoading}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>

                          <Input
                            type="number"
                            min="1"
                            max={item.maxQuantity}
                            value={item.quantity}
                            onChange={(e) =>
                              handleUpdateQuantity(
                                item.productId,
                                parseInt(e.target.value) || 1
                              )
                            }
                            disabled={isLoading}
                            className="w-20 text-center"
                          />

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleUpdateQuantity(
                                item.productId,
                                item.quantity + 1
                              )
                            }
                            disabled={
                              (item.maxQuantity &&
                                item.quantity >= item.maxQuantity) ||
                              isLoading
                            }
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">
                            ${item.unitPrice.toFixed(2)} each
                          </p>
                          <p className="text-lg font-bold">
                            ${item.totalPrice.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* Stock Warning */}
                      {item.maxQuantity && item.quantity >= item.maxQuantity && (
                        <div className="mt-2 flex items-center gap-2 text-sm text-amber-600">
                          <AlertCircle className="h-4 w-4" />
                          <span>Maximum available quantity reached</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">Calculated at checkout</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-3">
              <Button
                asChild
                size="lg"
                className="w-full"
                disabled={isLoading}
              >
                <Link href="/checkout">
                  Proceed to Checkout
                  <ArrowLeft className="ml-2 h-5 w-5 rotate-180" />
                </Link>
              </Button>
              <Button variant="outline" asChild size="lg" className="w-full">
                <Link href="/shop">Continue Shopping</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Clear Cart Confirmation Dialog */}
      <AlertDialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear Cart?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove all items from your cart? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isClearingCart}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearCart}
              disabled={isClearingCart}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isClearingCart ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Clearing...
                </>
              ) : (
                "Clear Cart"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}