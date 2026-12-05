"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./product.css";
import ProductSection from "@/components/ProductSection";
import type { ProductCardData } from "@/components/ProductCard";

interface ProductApiItem {
  id: string;
  name: string;
  price: string | number;
  imageUrl: string | null;
  description?: string | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface ProductApiResponse {
  success: boolean;
  data: ProductApiItem[];
  pagination: Pagination;
  message?: string;
}

// Danh mục sản phẩm
const CATEGORIES = [
  { label: "TẤT CẢ", value: "" },
  { label: "ÁO POLO", value: "ao-polo" },
  { label: "ÁO KHOÁC", value: "ao-khoac" },
  { label: "ÁO SƠ MI", value: "ao-so-mi" },
  { label: "ÁO PHÔNG", value: "ao-phong" },
  { label: "ÁO THUN", value: "ao-thun" },
];

// Các lựa chọn sắp xếp
const SORT_OPTIONS = [
  { label: "Mới nhất", value: "newest" },
  { label: "Giá thấp đến cao", value: "price_asc" },
  { label: "Giá cao đến thấp", value: "price_desc" },
];

export default function ProductPage() {
  // Danh mục đang chọn
  const [selectedCategory, setSelectedCategory] = useState("");

  // Sắp xếp đang chọn
  const [selectedSort, setSelectedSort] = useState("newest");

  // Danh sách sản phẩm
  const [products, setProducts] = useState<ProductCardData[]>([]);

  // Trạng thái tải dữ liệu
  const [loading, setLoading] = useState(true);

  // Thông báo lỗi
  const [error, setError] = useState("");

  // Lấy sản phẩm từ API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: "1",
          limit: "12",
          sortBy: selectedSort,
        });

        // Nếu không chọn TẤT CẢ thì gửi danh mục lên API
        if (selectedCategory) {
          params.set("categorySlug", selectedCategory);
        }

        const response = await fetch(`/api/products?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
        });

        const result: ProductApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Không thể lấy danh sách sản phẩm.",
          );
        }

        // Chuyển dữ liệu API thành ProductCardData
        const formattedProducts: ProductCardData[] = result.data.map(
          (product) => ({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            imageUrl: product.imageUrl,
          }),
        );

        setProducts(formattedProducts);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải sản phẩm.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      controller.abort();
    };
  }, [selectedCategory, selectedSort]);

  return (
    <div className="ProductPage">
      {/* Section 1: Tiêu đề trang */}
      <div className="section-one">
        <div className="container-one">
          <div className="inner-wrap">
            <h1>SẢN PHẨM</h1>
          </div>
        </div>
      </div>

      {/* Section 2: Breadcrumb */}
      <div className="section-two">
        <div className="container-two">
          <div className="inner-wrap">
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb inner-breadcrumb">
                <li className="breadcrumb-item">
                  <Link href="/">Trang chủ</Link>
                </li>

                <li className="breadcrumb-item active" aria-current="page">
                  Sản phẩm
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      {/* Section 3: Danh mục và sản phẩm */}
      <div className="section-three">
        <div className="container-three">
          <div className="inner-wrap">
            {/* Thanh tab danh mục */}
            <ul className="nav nav-underline inner-tabs">
              {CATEGORIES.map((category) => (
                <li className="nav-item" key={category.value || "all"}>
                  <button
                    type="button"
                    className={`nav-link ${
                      selectedCategory === category.value ? "active" : ""
                    }`}
                    onClick={() => setSelectedCategory(category.value)}
                  >
                    {category.label}
                  </button>
                </li>
              ))}
            </ul>

            {/* Bộ lọc sắp xếp */}
            <div className="dropdown inner-sort">
              <div className="inner-icon-sort">
                <i className="fi fi-rr-filter-list"></i>
              </div>

              <div className="inner-title-sort">Sắp xếp theo:</div>

              <button
                type="button"
                className="dropdown-toggle inner-sort-btn"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <span>
                  {
                    SORT_OPTIONS.find((option) => option.value === selectedSort)
                      ?.label
                  }
                </span>

                <i className="fi fi-rr-angle-small-down"></i>
              </button>

              <ul className="dropdown-menu inner-sort-menu">
                {SORT_OPTIONS.map((option) => (
                  <li key={option.value}>
                    <button
                      type="button"
                      className={`dropdown-item ${
                        selectedSort === option.value ? "active" : ""
                      }`}
                      onClick={() => setSelectedSort(option.value)}
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Danh sách sản phẩm */}
            <div className="tab-content inner-tab-content">
              <div className="tab-pane fade show active">
                {loading ? (
                  <div className="text-center py-5">Đang tải sản phẩm...</div>
                ) : error ? (
                  <div className="text-center py-5 text-danger">{error}</div>
                ) : products.length === 0 ? (
                  <div className="text-center py-5">
                    Không tìm thấy sản phẩm trong danh mục này.
                  </div>
                ) : (
                  <ProductSection
                    title={
                      selectedCategory
                        ? CATEGORIES.find(
                            (category) => category.value === selectedCategory,
                          )?.label || "SẢN PHẨM"
                        : "TẤT CẢ SẢN PHẨM"
                    }
                    subtitle="Khám phá các sản phẩm của LUMEN"
                    products={products}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
