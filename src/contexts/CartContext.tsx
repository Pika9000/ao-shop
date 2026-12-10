"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

// Một sản phẩm trong giỏ hàng

export interface CartItem {
  id: string;
  variantId: string;
  quantity: number;

  // Giá sau khi áp dụng SALE
  unitPrice: number;
  lineTotal: number;

  // Thông tin giá gốc
  originalUnitPrice: number;
  originalLineTotal: number;

  // Thông tin giảm giá
  discountAmount: number;
  discountPercent: number;
  isSale: boolean;

  stockQuantity: number;
  isOutOfStock: boolean;

  product: {
    id: string;
    name: string;
    imageUrl: string | null;
  };

  variant: {
    size: string;
    color: string;
  };
}

export interface CartData {
  id: string | null;
  items: CartItem[];
  totalItems: number;

  // Tổng tiền sau giảm
  subtotal: number;

  // Tổng tiền trước giảm
  originalSubtotal: number;

  // Tổng tiền tiết kiệm
  totalSavings: number;
}

// Kiểu dữ liệu API trả về
interface CartApiResponse {
  success: boolean;
  message?: string;
  data?: CartData;
}

// Dữ liệu gửi lên khi thêm sản phẩm
interface AddToCartInput {
  variantId: string;
  quantity?: number;
}

// Dữ liệu Context cung cấp cho component
interface CartContextType {
  cart: CartData;
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  loadingCart: boolean;

  refreshCart: () => Promise<void>;

  addToCart: (variantId: string, quantity?: number) => Promise<boolean>;

  updateCartItem: (itemId: string, quantity: number) => Promise<boolean>;

  removeCartItem: (itemId: string) => Promise<boolean>;
}

const emptyCart: CartData = {
  id: null,
  items: [],
  totalItems: 0,
  subtotal: 0,
  originalSubtotal: 0,
  totalSavings: 0,
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const router = useRouter();

  const [cart, setCart] = useState<CartData>(emptyCart);
  const [loadingCart, setLoadingCart] = useState(true);

  // Lấy giỏ hàng từ API
  const refreshCart = useCallback(async () => {
    if (status !== "authenticated") {
      setCart(emptyCart);
      setLoadingCart(false);
      return;
    }

    try {
      setLoadingCart(true);

      const response = await fetch("/api/cart", {
        method: "GET",
        cache: "no-store",
      });

      const result: CartApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Không thể lấy giỏ hàng.");
      }

      if (result.data) {
        setCart(result.data);
      } else {
        setCart(emptyCart);
      }
    } catch (error) {
      console.error("Lỗi lấy giỏ hàng:", error);
      setCart(emptyCart);
    } finally {
      setLoadingCart(false);
    }
  }, [status]);

  // Tự động lấy giỏ hàng khi đăng nhập
  useEffect(() => {
    if (status === "authenticated") {
      refreshCart();
    } else if (status === "unauthenticated") {
      setCart(emptyCart);
      setLoadingCart(false);
    }
  }, [status, refreshCart]);

  // Kiểm tra đăng nhập trước khi thao tác
  const requireLogin = useCallback(() => {
    if (status !== "authenticated") {
      router.push("/login");
      return false;
    }

    return true;
  }, [status, router]);

  // Thêm sản phẩm vào giỏ hàng
  const addToCart = useCallback(
    async (variantId: string, quantity: number = 1): Promise<boolean> => {
      if (!requireLogin()) {
        return false;
      }

      try {
        const input: AddToCartInput = {
          variantId,
          quantity,
        };

        const response = await fetch("/api/cart", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(input),
        });

        const result: CartApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Không thể thêm sản phẩm vào giỏ.");
        }

        if (result.data) {
          setCart(result.data);
        }

        return true;
      } catch (error) {
        console.error("Lỗi thêm vào giỏ hàng:", error);

        alert(
          error instanceof Error
            ? error.message
            : "Không thể thêm sản phẩm vào giỏ hàng.",
        );

        return false;
      }
    },
    [requireLogin],
  );

  // Cập nhật số lượng sản phẩm
  const updateCartItem = useCallback(
    async (itemId: string, quantity: number): Promise<boolean> => {
      if (!requireLogin()) {
        return false;
      }

      try {
        const response = await fetch(
          `/api/cart/${encodeURIComponent(itemId)}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ quantity }),
          },
        );

        const result: CartApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Không thể cập nhật số lượng.");
        }

        if (result.data) {
          setCart(result.data);
        }

        return true;
      } catch (error) {
        console.error("Lỗi cập nhật giỏ hàng:", error);

        alert(
          error instanceof Error
            ? error.message
            : "Không thể cập nhật giỏ hàng.",
        );

        return false;
      }
    },
    [requireLogin],
  );

  // Xóa một sản phẩm khỏi giỏ hàng
  const removeCartItem = useCallback(
    async (itemId: string): Promise<boolean> => {
      if (!requireLogin()) {
        return false;
      }

      try {
        const response = await fetch(
          `/api/cart/${encodeURIComponent(itemId)}`,
          {
            method: "DELETE",
          },
        );

        const result: CartApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Không thể xóa sản phẩm.");
        }

        if (result.data) {
          setCart(result.data);
        }

        return true;
      } catch (error) {
        console.error("Lỗi xóa sản phẩm:", error);

        alert(
          error instanceof Error
            ? error.message
            : "Không thể xóa sản phẩm khỏi giỏ hàng.",
        );

        return false;
      }
    },
    [requireLogin],
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItems: cart.items,
        cartCount: cart.totalItems,
        cartTotal: cart.subtotal,
        loadingCart,
        refreshCart,
        addToCart,
        updateCartItem,
        removeCartItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Hook sử dụng CartContext
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart phải được sử dụng bên trong CartProvider.");
  }

  return context;
}
