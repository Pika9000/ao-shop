"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFavorites } from "@/contexts/FavoriteContext";
import { useCart } from "@/contexts/CartContext";
import { useSession } from "next-auth/react";
import "./ProductCard.css";

export interface ProductCardData {
  id: string;
  name: string;
  price: number | string;

  imageUrl?: string | null;
  image?: string | null;
  badge?: string | null;

  isSale?: boolean;
  salePercent?: number | string | null;
  originalPrice?: number | string;
  finalPrice?: number | string;

  totalStock?: number;
  inStock?: boolean;

  // Các phân loại của sản phẩm
  variants?: {
    id: string;
    size: string;
    color: string;
    stockQuantity: number;
  }[];
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const router = useRouter();
  const { status } = useSession();

  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();

  const [isPending, setIsPending] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const isLiked = isFavorite(product.id);

  // Ảnh sản phẩm
  const displayImage =
    product.imageUrl || product.image || "/images/placeholder.png";

  // Giá sản phẩm
  const originalPrice = Number(product.originalPrice ?? product.price);
  const finalPrice = Number(product.finalPrice ?? product.price);
  const discountPercent = Number(product.salePercent ?? 0);

  const validOriginalPrice =
    Number.isFinite(originalPrice) && originalPrice >= 0;

  const validFinalPrice = Number.isFinite(finalPrice) && finalPrice >= 0;

  // Kiểm tra SALE
  const hasSale =
    product.isSale === true &&
    validOriginalPrice &&
    validFinalPrice &&
    originalPrice > 0 &&
    finalPrice < originalPrice;

  const formatPrice = (price: number) => `${price.toLocaleString("vi-VN")}đ`;

  // Thêm / bỏ yêu thích
  const handleToggleFavorite = async () => {
    // Đang kiểm tra trạng thái đăng nhập
    if (status === "loading") return;

    // Chưa đăng nhập thì chuyển đến trang đăng nhập
    if (status === "unauthenticated") {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }

    if (isPending) return;

    setIsPending(true);

    try {
      const success = await toggleFavorite(product.id);

      if (!success) {
        console.error("Không thể cập nhật sản phẩm yêu thích.");
      }
    } catch (error) {
      console.error("Lỗi cập nhật yêu thích:", error);
    } finally {
      setIsPending(false);
    }
  };

  // Thêm vào giỏ hàng
  const handleAddToCart = async () => {
    if (isAdding) return;

    const variants = product.variants ?? [];

    // Chưa có thông tin biến thể thì chuyển đến trang chi tiết
    if (variants.length === 0) {
      router.push(`/products/${product.id}`);
      return;
    }

    // Sản phẩm có nhiều biến thể thì cần chọn size và màu
    if (variants.length > 1) {
      router.push(`/products/${product.id}`);
      return;
    }

    // Sản phẩm chỉ có một biến thể
    const variant = variants[0];

    if (variant.stockQuantity <= 0) {
      alert("Sản phẩm hiện đã hết hàng.");
      return;
    }

    setIsAdding(true);

    try {
      const success = await addToCart(variant.id, 1);
    } catch (error) {
      console.error("Lỗi thêm vào giỏ hàng:", error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <article className="product-card">
      {/* Ảnh sản phẩm */}
      <div className="product-card-image">
        <Link
          href={`/products/${product.id}`}
          className="product-card-image-link"
          aria-label={`Xem ${product.name}`}
        >
          <img src={displayImage} alt={product.name} loading="lazy" />
        </Link>

        {/* Nhãn sản phẩm */}
        {hasSale ? (
          <span className="product-card-badge product-card-badge-sale">
            -{discountPercent}%
          </span>
        ) : (
          product.badge && (
            <span className="product-card-badge">{product.badge}</span>
          )
        )}

        {/* Nút yêu thích */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          // bỏ disabled={isPending}
          aria-busy={isPending}
          className={`product-card-wishlist ${isLiked ? "is-liked" : ""}`}
          aria-label={isLiked ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
          aria-pressed={isLiked}
        >
          {isLiked ? (
            // Trái tim đặc (khi đã thích)
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          ) : (
            // Trái tim rỗng (khi chưa thích)
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          )}{" "}
        </button>
      </div>

      {/* Thông tin sản phẩm */}
      <div className="product-card-content">
        <Link
          href={`/products/${product.id}`}
          className="product-card-name"
          title={product.name}
        >
          {product.name}
        </Link>

        {/* Giá sản phẩm */}
        <div className="product-card-price">
          {hasSale ? (
            <>
              <span className="product-card-price-sale">
                {formatPrice(finalPrice)}
              </span>

              <span className="product-card-price-old">
                {formatPrice(originalPrice)}
              </span>
            </>
          ) : (
            <span className="product-card-price-normal">
              {validOriginalPrice ? formatPrice(originalPrice) : "Liên hệ"}
            </span>
          )}
        </div>

        {/* Hai nút thao tác */}
        <div className="product-card-actions">
          <button
            type="button"
            className="product-card-add-cart"
            onClick={handleAddToCart}
            disabled={isAdding}
          >
            <i className="fi fi-rr-shopping-cart" />
            <span>{isAdding ? "ĐANG THÊM..." : "THÊM VÀO GIỎ"}</span>
          </button>

          <Link href={`/products/${product.id}`} className="product-card-buy">
            <span>MUA NGAY</span>
            <i className="fi fi-rr-arrow-small-right" />
          </Link>
        </div>
      </div>
    </article>
  );
}
