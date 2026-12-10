"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./product.css";

import ProductSection from "@/components/ProductSection";
import type { ProductCardData } from "@/components/ProductCard";

// Kiểu dữ liệu sản phẩm từ API
interface ProductApiItem {
  id: string;
  name: string;
  price: string | number;
  imageUrl: string | null;
  description?: string | null;
}

// Kiểu dữ liệu phân trang
interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Kiểu dữ liệu API trả về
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

// Các lựa chọn sắp xếp được API hỗ trợ
const SORT_OPTIONS = [
  { label: "Mới nhất", value: "newest" },
  { label: "Giá thấp đến cao", value: "price_asc" },
  { label: "Giá cao đến thấp", value: "price_desc" },
];

export default function ProductPage() {
  // 1. Trạng thái danh mục và sắp xếp
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSort, setSelectedSort] = useState("newest");

  // 2. Danh sách sản phẩm
  const [products, setProducts] = useState<ProductCardData[]>([]);

  // 3. Trạng thái tải dữ liệu và lỗi
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 4. Trạng thái phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  // 5. Lấy danh sách sản phẩm từ API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(currentPage),
          limit: "12",
          sortBy: selectedSort,
        });

        if (selectedCategory) {
          params.set("categorySlug", selectedCategory);
        }

        const response = await fetch(`/api/products?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const result: ProductApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Không thể lấy danh sách sản phẩm.",
          );
        }

        // Chuyển dữ liệu API sang kiểu ProductCardData
        const formattedProducts: ProductCardData[] = result.data.map(
          (product) => ({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            imageUrl: product.imageUrl,
          }),
        );

        setProducts(formattedProducts);
        setPagination(result.pagination);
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
  }, [selectedCategory, selectedSort, currentPage]);

  // 6. Chọn danh mục và quay về trang 1
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  // 7. Chọn kiểu sắp xếp và quay về trang 1
  const handleSortChange = (sort: string) => {
    setSelectedSort(sort);
    setCurrentPage(1);
  };

  // 8. Chuyển trang
  const handlePageChange = (page: number) => {
    if (!pagination) return;

    if (page < 1 || page > pagination.totalPages) return;

    setCurrentPage(page);

    // Cuộn về khu vực danh sách sản phẩm
    const section = document.querySelector(".section-three");

    if (section) {
      const top = section.getBoundingClientRect().top + window.scrollY - 100;

      window.scrollTo({
        top,
        behavior: "smooth",
      });
    }
  };

  // 9. Tạo danh sách số trang
  const getPageNumbers = () => {
    if (!pagination) return [];

    const totalPages = pagination.totalPages;
    const pages: number[] = [];

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (currentPage <= 2) {
      endPage = Math.min(totalPages, 5);
    }

    if (currentPage >= totalPages - 1) {
      startPage = Math.max(1, totalPages - 4);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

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

      {/* Section 3: Danh mục, sắp xếp và sản phẩm */}
      <div className="section-three">
        <div className="container-three">
          <div className="inner-wrap">
            {/* Thanh tab danh mục */}
            <ul className="nav nav-underline inner-tabs" role="tablist">
              {CATEGORIES.map((category) => (
                <li
                  className="nav-item"
                  role="presentation"
                  key={category.value || "all"}
                >
                  <button
                    type="button"
                    className={`nav-link ${
                      selectedCategory === category.value ? "active" : ""
                    }`}
                    role="tab"
                    aria-selected={selectedCategory === category.value}
                    onClick={() => handleCategoryChange(category.value)}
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
                      onClick={() => handleSortChange(option.value)}
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Danh sách sản phẩm */}
            <div className="tab-content inner-tab-content">
              <div className="tab-pane fade show active" role="tabpanel">
                {loading ? (
                  <div className="text-center py-5">Đang tải sản phẩm...</div>
                ) : error ? (
                  <div className="text-center py-5 text-danger">{error}</div>
                ) : products.length === 0 ? (
                  <div className="text-center py-5">
                    Không tìm thấy sản phẩm trong danh mục này.
                  </div>
                ) : (
                  <ProductSection products={products} onlyGrid />
                )}
              </div>
            </div>

            {/* Phân trang */}
            {!loading && !error && pagination && pagination.totalPages > 1 && (
              <div className="product-pagination">
                <div className="pagination-info">
                  Hiển thị {(currentPage - 1) * pagination.limit + 1}
                  {" - "}
                  {Math.min(
                    currentPage * pagination.limit,
                    pagination.total,
                  )}{" "}
                  trong tổng số {pagination.total} sản phẩm
                </div>

                <nav aria-label="Phân trang sản phẩm">
                  <ul className="pagination justify-content-center">
                    {/* Trang trước */}
                    <li
                      className={`page-item ${
                        !pagination.hasPreviousPage ? "disabled" : ""
                      }`}
                    >
                      <button
                        type="button"
                        className="page-link"
                        disabled={!pagination.hasPreviousPage}
                        onClick={() => handlePageChange(currentPage - 1)}
                      >
                        &laquo;
                      </button>
                    </li>

                    {/* Các số trang */}
                    {getPageNumbers().map((page) => (
                      <li
                        className={`page-item ${
                          currentPage === page ? "active" : ""
                        }`}
                        key={page}
                      >
                        <button
                          type="button"
                          className="page-link"
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </button>
                      </li>
                    ))}

                    {/* Trang sau */}
                    <li
                      className={`page-item ${
                        !pagination.hasNextPage ? "disabled" : ""
                      }`}
                    >
                      <button
                        type="button"
                        className="page-link"
                        disabled={!pagination.hasNextPage}
                        onClick={() => handlePageChange(currentPage + 1)}
                      >
                        &raquo;
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
