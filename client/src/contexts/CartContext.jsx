import { createContext, useContext, useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [localCart, setLocalCart] = useState(() => {
    try {
      const saved = localStorage.getItem("guestCart");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Check authentication status reactively
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("customerToken");
      setIsAuthenticated(!!token);
    };

    checkAuth();

    // Listen for storage changes (works across tabs)
    const handleStorageChange = (e) => {
      if (e.key === "customerToken") {
        checkAuth();
      }
    };

    // Custom event for same-tab updates
    const handleAuthUpdate = () => {
      checkAuth();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("auth-update", handleAuthUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("auth-update", handleAuthUpdate);
    };
  }, []);

  // Sync local cart to localStorage
  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem("guestCart", JSON.stringify(localCart));
    }
  }, [localCart, isAuthenticated]);

  // Handle guest cart to server sync upon login
  useEffect(() => {
    const syncCart = async () => {
      if (isAuthenticated && localCart.length > 0) {
        try {
          // Push items sequentially or in parallel - sequentially is safer for race conditions on server
          for (const item of localCart) {
            await apiRequest("POST", "/api/cart", {
              projectId: item.projectId,
              quantityOption: item.quantityOption,
              selectedAddons: item.selectedAddons || [],
              quantity: item.quantity || 1
            });
          }

          // Clear local cart after successful sync
          setLocalCart([]);
          localStorage.removeItem("guestCart");

          // Invalidate server queries to show merged results
          queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
          queryClient.invalidateQueries({ queryKey: ["/api/cart/count"] });

          toast({
            title: "Cart Merged",
            description: "Your guest items have been added to your account.",
          });
        } catch (error) {
          console.error("Failed to sync guest cart:", error);
        }
      }
    };

    syncCart();
  }, [isAuthenticated, queryClient, toast]); // localCart is intentionally omitted to avoid loops during sync

  // Fetch cart data from server
  const {
    data: serverCartItems = [],
    isLoading: isCartLoading,
    refetch: refetchCart,
  } = useQuery({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated,
    retry: false,
    onError: () => {
      // Silent fail if not authenticated
    },
  });

  // Effective cart items
  const cartItems = isAuthenticated ? serverCartItems : localCart;

  // Fetch cart count
  const { data: cartCountData } = useQuery({
    queryKey: ["/api/cart/count"],
    enabled: isAuthenticated,
    retry: false,
  });

  const cartCount = isAuthenticated
    ? (cartCountData?.count || 0)
    : localCart.length;

  // Calculate cart totals
  const cartTotals = cartItems.reduce(
    (acc, item) => {
      const project = item.project;
      if (!project) return acc;

      const quantityOption = item.quantityOption;
      // Handle both cases: project-level price or quantity-specific price
      const itemPrice = quantityOption?.price
        ? parseFloat(quantityOption.price)
        : (parseFloat(project.price) * (1 - (parseFloat(project.discount || 0) / 100)));

      const itemQuantity = item.quantity || 1;

      // Calculate addon prices
      const addonTotal = (item.selectedAddons || []).reduce((sum, addonIndex) => {
        const addon = project.addons?.[addonIndex];
        if (!addon) return sum;
        return sum + parseFloat(addon.price || 0);
      }, 0);

      const itemTotal = (itemPrice + addonTotal) * itemQuantity;

      return {
        subtotal: acc.subtotal + itemTotal,
        items: acc.items + itemQuantity,
      };
    },
    { subtotal: 0, items: 0 }
  );

  // Mutations
  const addToCartMutation = useMutation({
    mutationFn: async (cartData) => {
      return await apiRequest("POST", "/api/cart", cartData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cart/count"] });
      toast({
        title: "Added to Cart",
        description: "Your session is synced with the server.",
      });
    },
  });

  const addToCart = (cartData) => {
    if (isAuthenticated) {
      addToCartMutation.mutate(cartData);
    } else {
      // Guest logic
      setLocalCart(prev => {
        const existingIndex = prev.findIndex(item =>
          item.projectId === cartData.projectId &&
          JSON.stringify(item.quantityOption) === JSON.stringify(cartData.quantityOption)
        );

        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex].quantity += (cartData.quantity || 1);
          return updated;
        } else {
          return [...prev, {
            ...cartData,
            id: `local-${Date.now()}`,
            quantity: cartData.quantity || 1
          }];
        }
      });
      toast({
        title: "Added to Cart",
        description: "Product added as guest.",
      });
    }
  };

  const updateCartItem = (id, data) => {
    if (isAuthenticated) {
      updateCartMutation.mutate({ id, ...data });
    } else {
      setLocalCart(prev => prev.map(item =>
        item.id === id ? { ...item, ...data } : item
      ));
    }
  };

  const removeFromCart = (id) => {
    if (isAuthenticated) {
      removeFromCartMutation.mutate(id);
    } else {
      setLocalCart(prev => prev.filter(item => item.id !== id));
      toast({
        title: "Removed",
        description: "Item removed from guest cart.",
      });
    }
  };

  const clearCart = () => {
    if (isAuthenticated) {
      clearCartMutation.mutate();
    } else {
      setLocalCart([]);
    }
  };

  const updateCartMutation = useMutation({
    mutationFn: async ({ id, ...data }) => {
      return await apiRequest("PUT", `/api/cart/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cart/count"] });
    },
  });

  const removeFromCartMutation = useMutation({
    mutationFn: async (id) => {
      return await apiRequest("DELETE", `/api/cart/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cart/count"] });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", "/api/cart");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cart/count"] });
    },
  });

  const value = {
    cartItems,
    cartCount,
    cartTotals,
    isCartLoading,
    isAuthenticated,
    setIsAuthenticated,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    refetchCart,
    isAddingToCart: addToCartMutation.isPending,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
