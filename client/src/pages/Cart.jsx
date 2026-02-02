import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/CartContext";
import { formatCurrency } from "@/lib/utils";
import { ShoppingBag, Trash2, Plus, Minus, ShoppingCart, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Cart() {
  const { cartItems, cartTotals, isCartLoading, updateCartItem, removeFromCart, isAuthenticated } = useCart();

  const handleQuantityChange = (item, newQuantity) => {
    if (newQuantity < 1) return;
    if (newQuantity > 99) return;
    updateCartItem(item.id, { quantity: newQuantity });
  };

  // No longer blocking the cart for guest users.
  // We'll show the cart regardless of authentication status, using localCart for guests.


  if (isCartLoading) {
    return (
      <div className="min-h-screen bg-black py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-48"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-black py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <Card className="text-center py-12 bg-zinc-900 border-zinc-800">
            <CardContent className="space-y-4">
              <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground" />
              <h2 className="text-2xl font-bold">Your Cart is Empty</h2>
              <p className="text-muted-foreground">Add some products to your cart to get started</p>
              <Link href="/projects">
                <Button>
                  Browse Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-white">Shopping Cart</h1>
          <p className="text-gray-400">
            {cartTotals.items} {cartTotals.items === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, index) => {
              const project = item.project;
              if (!project) return null;

              const quantityOption = item.quantityOption;
              const itemPrice = parseFloat(quantityOption.price || 0);

              // Calculate addon prices
              const addonTotal = (item.selectedAddons || []).reduce((sum, addonIndex) => {
                const addon = project.addons?.[addonIndex];
                if (!addon) return sum;
                return sum + parseFloat(addon.price || 0);
              }, 0);

              const itemTotal = (itemPrice + addonTotal) * item.quantity;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-zinc-900 border-zinc-800">
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <Link href={`/project/${project.id}`}>
                          <img
                            src={project.imageUrl}
                            alt={project.title}
                            className="w-24 h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition"
                          />
                        </Link>

                        {/* Product Details */}
                        <div className="flex-1 space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <Link href={`/project/${project.id}`}>
                                <h3 className="font-semibold hover:text-primary cursor-pointer">
                                  {project.title}
                                </h3>
                              </Link>
                              <p className="text-sm text-muted-foreground">
                                {quantityOption.value} {quantityOption.unit}
                                {quantityOption.sufficientFor && ` - ${quantityOption.sufficientFor}`}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeFromCart(item.id)}
                              className="hover:bg-destructive hover:text-destructive-foreground"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* Selected Addons */}
                          {item.selectedAddons && item.selectedAddons.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-muted-foreground">Add-ons:</p>
                              {item.selectedAddons.map((addonIndex) => {
                                const addon = project.addons?.[addonIndex];
                                if (!addon) return null;
                                return (
                                  <Badge key={addonIndex} variant="secondary" className="text-xs mr-1">
                                    {addon.name} (+{formatCurrency(addon.price)})
                                  </Badge>
                                );
                              })}
                            </div>
                          )}

                          {/* Quantity and Price */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleQuantityChange(item, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <Input
                                type="number"
                                min="1"
                                max="99"
                                value={item.quantity}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 1;
                                  handleQuantityChange(item, val);
                                }}
                                className="w-16 h-8 text-center"
                              />
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleQuantityChange(item, item.quantity + 1)}
                                disabled={item.quantity >= 99}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">{formatCurrency(itemTotal)}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatCurrency(itemPrice + addonTotal)} each
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal ({cartTotals.items} items)</span>
                    <span className="font-medium">{formatCurrency(cartTotals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-medium text-green-600">FREE</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(cartTotals.subtotal)}</span>
                  </div>
                </div>

                <Link href="/checkout" className="block">
                  <Button className="w-full" size="lg">
                    Proceed to Checkout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>

                <Link href="/projects">
                  <Button variant="outline" className="w-full">
                    Continue Shopping
                  </Button>
                </Link>

                <div className="pt-4 space-y-2 text-xs text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    Secure Checkout
                  </p>
                  <p>All transactions are secure and encrypted</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
