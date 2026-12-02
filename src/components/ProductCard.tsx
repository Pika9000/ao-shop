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
}

export default function ProductCard({
  product,
}: {
  product: ProductCardData;
}) {
  const {
    isFavorite,
    toggleFavorite,
  } = useFavorites();

  const [isPending, setIsPending] = useState(false);

  // Kiểm tra sản phẩm đã được yêu thích chưa
  const isLiked = isFavorite(product.id);

  const displayImage =
    product.imageUrl || product.image || "/images/placeholder.png";

  const formattedPrice =
    `${Number(product.price).toLocaleString("vi-VN")}đ`;

  // Xử lý khi nhấn nút yêu thích
  const handleToggleFavorite = async () => {
    if (isPending) return;

    setIsPending(true);

    try {
      const success = await toggleFavorite(product.id);

      if (!success) {
        console.log("Không thể cập nhật sản phẩm yêu thích.");
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="container-box">
      <div className="inner-wrap">
        <div className="inner-top">
          <Link href={`/products/${product.id}`}>
            <img
              src={displayImage}
              alt={product.name}
              loading="lazy"
            />
          </Link>

          <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={isPending}
            className={`btn-wishlist ${isLiked ? "is-liked" : ""}`}
            aria-label={
              isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"
            }
            aria-pressed={isLiked}
          >
            <i
              className={
                isLiked ? "fi fi-sr-heart" : "fi fi-rr-heart"
              }
            ></i>
          </button>

          {product.badge && (
            <div className="container-tab">
              <div className="tab-new">
                {product.badge}
              </div>
            </div>
          )}
        </div>

        <div className="inner-bot">
          <Link
            href={`/products/${product.id}`}
            className="inner-title"
          >
            {product.name}
          </Link>

          <div className="inner-price">
            {formattedPrice}
          </div>

          <Link
            href={`/products/${product.id}`}
            className="btn-buy-now"
          >
            Mua ngay
          </Link>
        </div>
      </div>
    </div>
  );
}
