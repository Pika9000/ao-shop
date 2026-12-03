"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useFavorites } from "@/contexts/FavoriteContext";

export interface ProductCardData {
  id: string;
  name: string;
  price: number | string;

  image?: string | null;
  imageUrl?: string | null;
  badge?: string | null;

  // Thông tin SALE
  isSale?: boolean;
  salePercent?: number | string | null;
  originalPrice?: number | string;
  finalPrice?: number | string;
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const { isFavorite, toggleFavorite } = useFavorites();

  const [isPending, setIsPending] = useState(false);

  const isLiked = isFavorite(product.id);

  const displayImage =
    product.imageUrl || product.image || "/images/placeholder.png";

  // Chuyển giá về kiểu number
  const originalPrice = Number(product.originalPrice ?? product.price);

  const finalPrice = Number(product.finalPrice ?? product.price);

  const discountPercent = Number(product.salePercent ?? 0);

  // Kiểm tra sản phẩm có đang SALE không
  const hasSale =
    product.isSale === true &&
    Number.isFinite(originalPrice) &&
    Number.isFinite(finalPrice) &&
    originalPrice > 0 &&
    finalPrice >= 0 &&
    finalPrice < originalPrice;

  // Định dạng tiền Việt Nam
  const formatPrice = (price: number) => `${price.toLocaleString("vi-VN")}đ`;

  // Thêm hoặc bỏ yêu thích
  const handleToggleFavorite = async () => {
    if (isPending) return;

    setIsPending(true);

    try {
      const success = await toggleFavorite(product.id);

      if (!success) {
        console.error("Không thể cập nhật sản phẩm yêu thích.");
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật sản phẩm yêu thích:", error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="container-box">
      <div className="inner-wrap">
        {/* Ảnh sản phẩm */}
        <div className="inner-top">
          <Link href={`/products/${product.id}`}>
            <img src={displayImage} alt={product.name} loading="lazy" />
          </Link>

          {/* Nút yêu thích */}
          <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={isPending}
            className={`btn-wishlist ${isLiked ? "is-liked" : ""}`}
            aria-label={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
            aria-pressed={isLiked}
          >
            <i className={isLiked ? "fi fi-sr-heart" : "fi fi-rr-heart"}></i>
          </button>

          {/* Nhãn SALE */}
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
          <Link href={`/products/${product.id}`} className="inner-title">
            {product.name}
          </Link>

          {/* Giá sản phẩm */}
          <div className="inner-price">
            {hasSale ? (
              <>
                <span className="sale-final-price">
                  {formatPrice(finalPrice)}
                </span>

                <span className="sale-original-price">
                  {formatPrice(originalPrice)}
                </span>
              </>
            ) : (
              <span>{formatPrice(originalPrice)}</span>
            )}
          </div>

          {/* Nút mua ngay */}
          <Link href={`/products/${product.id}`} className="btn-buy-now">
            Mua ngay
          </Link>
        </div>
      </div>
    </div>
  );
}
