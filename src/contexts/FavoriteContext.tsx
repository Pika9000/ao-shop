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

interface FavoriteItem {
  id: string;
  userId: string;
  productId: string;
}

interface FavoriteApiResponse {
  message: string;
  data?: FavoriteItem[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface FavoriteContextType {
  favoriteIds: Set<string>;
  favoriteCount: number;
  loadingFavorites: boolean;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => Promise<boolean>;
  removeFavorite: (productId: string) => Promise<boolean>;
}

const FavoriteContext = createContext<FavoriteContextType | undefined>(
  undefined,
);

export function FavoriteProvider({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const router = useRouter();

  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  const [favoriteCount, setFavoriteCount] = useState(0);
  const [loadingFavorites, setLoadingFavorites] = useState(true);

  // Lấy toàn bộ danh sách yêu thích
  const fetchFavorites = useCallback(async () => {
    try {
      setLoadingFavorites(true);

      const firstResponse = await fetch("/api/favorites?page=1&limit=50");

      const firstResult: FavoriteApiResponse = await firstResponse.json();

      if (!firstResponse.ok) {
        throw new Error(
          firstResult.message || "Không thể lấy danh sách yêu thích.",
        );
      }

      let allFavorites = firstResult.data ?? [];

      const totalPages = firstResult.pagination?.totalPages ?? 1;
      const total = firstResult.pagination?.total ?? allFavorites.length;

      // Lấy các trang tiếp theo nếu có
      for (let page = 2; page <= totalPages; page++) {
        const response = await fetch(`/api/favorites?page=${page}&limit=50`);

        const result: FavoriteApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Không thể lấy danh sách yêu thích.",
          );
        }

        allFavorites = [...allFavorites, ...(result.data ?? [])];
      }

      setFavoriteIds(new Set(allFavorites.map((item) => item.productId)));

      setFavoriteCount(total);
    } catch (error) {
      console.error("Lỗi lấy danh sách yêu thích:", error);
      setFavoriteIds(new Set());
      setFavoriteCount(0);
    } finally {
      setLoadingFavorites(false);
    }
  }, []);

  // Theo dõi trạng thái đăng nhập
  useEffect(() => {
    if (status === "authenticated") {
      fetchFavorites();
    } else if (status === "unauthenticated") {
      setFavoriteIds(new Set());
      setFavoriteCount(0);
      setLoadingFavorites(false);
    }
  }, [status, fetchFavorites]);

  // Kiểm tra sản phẩm đã yêu thích chưa
  const isFavorite = useCallback(
    (productId: string) => favoriteIds.has(productId),
    [favoriteIds],
  );

  // Xóa sản phẩm yêu thích
  const removeFavorite = useCallback(
    async (productId: string): Promise<boolean> => {
      try {
        const response = await fetch(
          `/api/favorites/${encodeURIComponent(productId)}`,
          { method: "DELETE" },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Không thể xóa sản phẩm yêu thích.",
          );
        }

        setFavoriteIds((previous) => {
          const updated = new Set(previous);
          updated.delete(productId);
          return updated;
        });

        setFavoriteCount((previous) => Math.max(0, previous - 1));

        return true;
      } catch (error) {
        console.error("Lỗi xóa sản phẩm yêu thích:", error);
        return false;
      }
    },
    [],
  );

  // Thêm hoặc bỏ yêu thích
  const toggleFavorite = useCallback(
    async (productId: string): Promise<boolean> => {
      if (status !== "authenticated") {
        router.push("/login");
        return false;
      }

      if (favoriteIds.has(productId)) {
        return removeFavorite(productId);
      }

      try {
        const response = await fetch("/api/favorites", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ productId }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Không thể thêm sản phẩm yêu thích.",
          );
        }

        setFavoriteIds((previous) => {
          const updated = new Set(previous);
          updated.add(productId);
          return updated;
        });

        setFavoriteCount((previous) => previous + 1);

        return true;
      } catch (error) {
        console.error("Lỗi thêm sản phẩm yêu thích:", error);
        return false;
      }
    },
    [status, favoriteIds, removeFavorite, router],
  );

  return (
    <FavoriteContext.Provider
      value={{
        favoriteIds,
        favoriteCount,
        loadingFavorites,
        isFavorite,
        toggleFavorite,
        removeFavorite,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoriteContext);

  if (!context) {
    throw new Error(
      "useFavorites phải được sử dụng bên trong FavoriteProvider.",
    );
  }

  return context;
}
