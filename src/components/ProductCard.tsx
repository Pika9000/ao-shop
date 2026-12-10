"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import { useFavorites } from "@/contexts/FavoriteContext";
import { useCart } from "@/contexts/CartContext";

import "./ProductCard.css";

// Kiểu dữ liệu sản phẩm lấy từ API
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

  // Chuyển giá API thành số
  const parsePrice = (value: number | string | undefined) => {
    if (value === undefined || value === null || value === "") {
      return NaN;
    }

    if (typeof value === "number") return value;

    // Hỗ trợ giá dạng "350000" hoặc "350.000đ"
    return Number(value.replace(/[^\d]/g, ""));
  };

  // Giá sản phẩm
  const originalPrice = parsePrice(product.originalPrice ?? product.price);

  const finalPrice = parsePrice(product.finalPrice ?? product.price);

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

  // Định dạng tiền Việt Nam
  const formatPrice = (price: number) => `${price.toLocaleString("vi-VN")}đ`;

  // Trang chi tiết
  const productDetailUrl = `/products/${product.id}`;

  // Thêm / bỏ yêu thích
  const handleToggleFavorite = async () => {
    if (status === "loading" || isPending) return;

    if (status === "unauthenticated") {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }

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
    if (isAdding || status === "loading") return;

    // Giỏ hàng yêu cầu đăng nhập
    if (status === "unauthenticated") {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }

    const variants = product.variants ?? [];

    // Không có biến thể: chuyển đến trang chi tiết
    if (variants.length === 0) {
      router.push(productDetailUrl);
      return;
    }

    // Nhiều biến thể: cần chọn size và màu
    if (variants.length > 1) {
      router.push(productDetailUrl);
      return;
    }

    // Chỉ có một biến thể
    const variant = variants[0];

    if (variant.stockQuantity <= 0) {
      alert("Sản phẩm hiện đã hết hàng.");
      return;
    }

    setIsAdding(true);

    try {
      await addToCart(variant.id, 1);
    } catch (error) {
      console.error("Lỗi thêm vào giỏ hàng:", error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="col-xl-3 col-lg-4 col-md-6 col-12">
      <div className="container-box">
        <div className="inner-wrap">
          {/* Hình ảnh sản phẩm */}
          <div className="inner-top">
            <Link href={productDetailUrl}>
              <img src={displayImage} alt={product.name} loading="lazy" />
            </Link>

            {/* Yêu thích */}
            <button
              type="button"
              onClick={handleToggleFavorite}
              className={`btn-wishlist ${isLiked ? "is-liked" : ""}`}
              aria-label={isLiked ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
              aria-pressed={isLiked}
              aria-busy={isPending}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill={isLiked ? "#f24a48" : "none"}
                stroke={isLiked ? "#f24a48" : "#333"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>

            {/* Nhãn SALE hoặc badge */}
            {hasSale ? (
              <div className="container-tab">
                <div className="tab-new">-{discountPercent}%</div>
              </div>
            ) : (
              product.badge && (
                <div className="container-tab">
                  <div className="tab-new">{product.badge}</div>
                </div>
              )
            )}
          </div>

          {/* Thông tin sản phẩm */}
          <div className="inner-bot">
            <Link
              href={productDetailUrl}
              className="inner-title"
              title={product.name}
            >
              {product.name}
            </Link>

            {/* Giá */}
            <div className="inner-price">
              {hasSale ? (
                <>
                  <span className="product-card-price-sale">
                    {formatPrice(finalPrice)}
                  </span>

                  <span className="product-card-price-old">
                    {formatPrice(originalPrice)}
                  </span>
                </>
              ) : validOriginalPrice ? (
                formatPrice(originalPrice)
              ) : (
                "Liên hệ"
              )}
            </div>

            {/* Hai nút thao tác */}
            <div className="product-card-actions">
              <button
                type="button"
                className="product-card-add-cart"
                onClick={handleAddToCart}
                disabled={isAdding || status === "loading"}
              >
                <i className="fi fi-rr-shopping-cart" />

                <span>{isAdding ? "ĐANG THÊM..." : "THÊM VÀO GIỎ"}</span>
              </button>

              <Link href={productDetailUrl} className="btn-buy-now">
                Mua ngay
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
