
"use client";

import React from "react";
import Link from "next/link";

import ProductCard, {
  ProductCardData,
} from "./ProductCard";

import "./ProductSection.css";

interface ProductSectionProps {
  title?: string;
  subtitle?: string;
  products: ProductCardData[];
  onlyGrid?: boolean;
  viewAllHref?: string;
}

export default function ProductSection({
  title,
  subtitle,
  products = [],
  onlyGrid = false,
  viewAllHref,
}: ProductSectionProps) {

  // Kiểm tra danh sách sản phẩm
  const hasProducts = products && products.length > 0;

  // Chỉ hiển thị lưới sản phẩm
  // Không hiển thị tiêu đề và khung section
  if (onlyGrid) {
    return (
      <div className="row">
        {hasProducts ? (
          products.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
            />
          ))
        ) : (
          <div className="col-12 text-center py-5 text-muted">
            Hiện chưa có sản phẩm nào.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="section-two">
      <div className="container container-2">

        {/* Tiêu đề sản phẩm */}
        <div className="row">
          <div className="col-12">
            <div className="inner-header-2">

              {title && (
                <h2 className="inner-title-2">
                  {title}
                </h2>
              )}

              {subtitle && (
                <p className="inner-desc-2">
                  {subtitle}
                </p>
              )}

            </div>
          </div>
        </div>

        {/* Lưới sản phẩm */}
        <div className="row g-4">
          {hasProducts ? (
            products.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
              />
            ))
          ) : (
            <div className="col-12 text-center py-5 text-muted">
              Hiện chưa có sản phẩm nào trong mục này.
            </div>
          )}
        </div>

        {/* Nút xem tất cả */}
        {viewAllHref && hasProducts && (
          <div className="text-center mt-4">
            <Link
              href={viewAllHref}
              className="btn-view-all"
            >
              Xem tất cả
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
