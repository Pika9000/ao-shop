"use client";

import React, { useState } from "react";
import Link from "next/link";

export interface ProductCardData {
  id: string;
  name: string;
  price: number | string;
  image?: string | null;
  imageUrl?: string | null;
  badge?: string | null;
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const [isLiked, setIsLiked] = useState(false);

  // Ưu tiên lấy imageUrl từ database, nếu không có thì lấy image hoặc ảnh mặc định
  const displayImage =
    product.imageUrl || product.image || "/images/placeholder.png";

  // Định dạng giá tiền sang VNĐ (VD: 250000 -> "250.000đ")
  const formattedPrice =
    typeof product.price === "number"
      ? `${product.price.toLocaleString("vi-VN")}đ`
      : product.price;

  return (
    <div className="col-xl-3 col-lg-4 col-md-6 col-12">
      <div className="container-box">
        <div className="inner-wrap">
          <div className="inner-top">
            <Link href={`/products/${product.id}`}>
              <img src={displayImage} alt={product.name} />
            </Link>

            <button
              type="button"
              onClick={() => setIsLiked(!isLiked)}
              className={`btn-wishlist ${isLiked ? "is-liked" : ""}`}
              aria-label="Yêu thích"
            >
              <i className={isLiked ? "fi fi-sr-heart" : "fi fi-rr-heart"}></i>
            </button>

            {/* Nếu sản phẩm có nhãn (badge) thì mới hiển thị */}
            {product.badge && (
              <div className="container-tab">
                <div className="tab-new">{product.badge}</div>
              </div>
            )}
          </div>

          <div className="inner-bot">
            <Link href={`/products/${product.id}`} className="inner-title">
              {product.name}
            </Link>
            <div className="inner-price">{formattedPrice}</div>
            <Link href={`/products/${product.id}`}>
              <button type="button" className="btn-buy-now">
                Mua ngay
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
