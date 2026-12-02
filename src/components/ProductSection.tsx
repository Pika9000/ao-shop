import React from "react";
import Link from "next/link";
import ProductCard, { ProductCardData } from "./ProductCard";
import "./ProductSection.css";

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  products: ProductCardData[];
  viewAllHref?: string; // Thêm link xem tất cả (tùy chọn)
}

export default function ProductSection({
  title,
  subtitle,
  products,
  viewAllHref,
}: ProductSectionProps) {
  return (
    <section className="section-two">
      <div className="container container-2">
        {/* Phần tiêu đề động theo props */}
        <div className="row">
          <div className="col-12">
            <div className="inner-header-2">
              <h2 className="inner-title-2">{title}</h2>
              {subtitle && <p className="inner-desc-2">{subtitle}</p>}
            </div>
          </div>
        </div>

        {/* Phần lưới sản phẩm */}
        <div className="row g-4">
          {products && products.length > 0 ? (
            products.map((item) => (
              <div key={item.id} className="col-xl-3 col-lg-4 col-md-6 col-12">
                <ProductCard product={item} />
              </div>
            ))
          ) : (
            <div className="col-12 text-center py-5 text-muted">
              Hiện chưa có sản phẩm nào trong mục này.
            </div>
          )}
        </div>

        {/* Nút Xem tất cả nếu có truyền viewAllHref */}
        {viewAllHref && products.length > 0 && (
          <div className="text-center mt-4">
            <Link href={viewAllHref} className="btn-view-all">
              Xem tất cả
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
