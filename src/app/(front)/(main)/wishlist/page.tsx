"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

import ProductCard, { ProductCardData } from "@/components/ProductCard";
import { useFavorites } from "@/contexts/FavoriteContext";

import "./wishlist.css";

interface FavoriteApiItem {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
  product: {
    id: string;
    name: string;
    price: number | string;
    imageUrl?: string | null;
    description?: string | null;
    category?: {
      id: string;
      name: string;
      slug: string;
    } | null;
  };
}

interface FavoriteApiResponse {
  message?: string;
  data?: FavoriteApiItem[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function WishlistPage() {
  const { status } = useSession();
  const { favoriteCount } = useFavorites();

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy danh sách sản phẩm yêu thích từ API
  const fetchFavorites = useCallback(async () => {
    try {
      setError("");
      setIsLoading(true);

      const response = await fetch("/api/favorites?page=1&limit=100", {
        method: "GET",
        cache: "no-store",
      });

      const result: FavoriteApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Không thể tải danh sách sản phẩm yêu thích.",
        );
      }

      const favoriteItems = result.data || [];

      // Chuyển dữ liệu Favorite từ API thành dữ liệu ProductCard
      const productList: ProductCardData[] = favoriteItems.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        price: Number(item.product.price),
        imageUrl: item.product.imageUrl || null,
      }));

      setProducts(productList);
    } catch (err) {
      console.error("Lỗi tải danh sách yêu thích:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi tải danh sách yêu thích.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Tải và đồng bộ danh sách yêu thích
  useEffect(() => {
    if (status === "authenticated") {
      fetchFavorites();
    } else if (status === "unauthenticated") {
      setProducts([]);
      setIsLoading(false);
    }
  }, [status, favoriteCount, fetchFavorites]);

  // Đang kiểm tra trạng thái đăng nhập
  if (status === "loading") {
    return (
      <main className="wishlist-page">
        <div className="wishlist-loading">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Đang tải...</span>
          </div>
          <p>Đang kiểm tra tài khoản...</p>
        </div>
      </main>
    );
  }

  // Người dùng chưa đăng nhập
  if (status === "unauthenticated") {
    return (
      <main className="wishlist-page">
        <div className="wishlist-heading">
          <h1>Sản phẩm yêu thích</h1>
          <p>Những sản phẩm bạn đã lưu lại tại LUMEN.</p>
        </div>

        <div className="wishlist-empty">
          <i className="fi fi-rr-heart"></i>
          <h2>Bạn chưa đăng nhập</h2>
          <p>Vui lòng đăng nhập để xem danh sách sản phẩm yêu thích.</p>
          <Link href="/login" className="wishlist-action">
            Đăng nhập ngay
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="wishlist-page">
      {/* Tiêu đề */}
      <div className="wishlist-heading">
        <div>
          <h1>Sản phẩm yêu thích</h1>
          <p>Những sản phẩm bạn đã lưu lại tại LUMEN.</p>
        </div>

        {!isLoading && !error && (
          <span className="wishlist-total">{products.length} sản phẩm</span>
        )}
      </div>

      {/* Đang tải dữ liệu */}
      {isLoading && (
        <div className="wishlist-loading">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Đang tải...</span>
          </div>
          <p>Đang tải danh sách yêu thích...</p>
        </div>
      )}

      {/* Có lỗi khi tải dữ liệu */}
      {!isLoading && error && (
        <div className="wishlist-empty">
          <i className="fi fi-rr-exclamation"></i>
          <h2>Không thể tải dữ liệu</h2>
          <p>{error}</p>

          <button
            type="button"
            className="wishlist-action"
            onClick={fetchFavorites}
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Danh sách trống */}
      {!isLoading && !error && products.length === 0 && (
        <div className="wishlist-empty">
          <i className="fi fi-rr-heart"></i>
          <h2>Danh sách yêu thích đang trống</h2>
          <p>
            Bạn chưa lưu sản phẩm nào. Hãy khám phá các sản phẩm tại LUMEN và
            nhấn vào biểu tượng trái tim để lưu lại nhé!
          </p>

          <Link href="/products" className="wishlist-action">
            Khám phá sản phẩm
          </Link>
        </div>
      )}

      {/* Danh sách sản phẩm */}
      {!isLoading && !error && products.length > 0 && (
        <div className="wishlist-grid">
          {products.map((product) => (
            <div className="wishlist-item" key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}

      {/* Tiếp tục mua sắm */}
      {!isLoading && !error && products.length > 0 && (
        <div className="wishlist-continue">
          <Link href="/products">
            <i className="fi fi-rr-arrow-left"></i>
            Tiếp tục mua sắm
          </Link>
        </div>
      )}
    </main>
  );
}
