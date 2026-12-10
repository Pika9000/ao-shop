"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";
import "./sale.css";

type ProductPricing = {
  originalPrice: number | string;
  finalPrice: number | string;
  discountAmount: number | string;
  discountPercent: number | string;
};

type SaleProduct = ProductCardData & {
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;

  salePercent?: number | string | null;
  isSale?: boolean;

  minVariantPrice?: number | string;
  minVariantPricing?: ProductPricing;
  pricing?: ProductPricing;
};

type SortOption = {
  label: string;
  value: string;
};

const PAGE_SIZE = 12;

const SORT_OPTIONS: SortOption[] = [
  { label: "Giá thấp nhất", value: "price_asc" },
  { label: "Sale từ 99k", value: "under_99k" },
  { label: "Sale 10%", value: "percent_10" },
  { label: "Sale 20%", value: "percent_20" },
  { label: "Sale 30%", value: "percent_30" },
  { label: "Giảm giá nhiều nhất", value: "discount_desc" },
  { label: "Giảm giá % nhiều nhất", value: "discount_percent_desc" },
  { label: "Mới nhất", value: "newest" },
];

const CATEGORY_TABS = [
  { label: "TẤT CẢ", value: "all" },
  { label: "ÁO POLO", value: "polo" },
  { label: "ÁO KHOÁC", value: "jacket" },
  { label: "ÁO SƠ MI", value: "shirt" },
  { label: "ÁO PHÔNG", value: "ao-phong" },
  { label: "ÁO THUN", value: "tshirt" },
];

function toNumber(value: unknown, fallback = 0): number {
  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
}

// Chuẩn hóa tiếng Việt để so sánh tên danh mục
function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

// Lọc sản phẩm theo danh mục
function matchesCategory(product: SaleProduct, category: string) {
  if (category === "all") return true;

  const categoryName = normalizeText(product.category?.name ?? "");
  const categorySlug = normalizeText(product.category?.slug ?? "");
  const productName = normalizeText(product.name);

  const categoryText = `${categoryName} ${categorySlug} ${productName}`;

  switch (category) {
    case "polo":
      return categoryText.includes("polo");

    case "jacket":
      return categoryText.includes("khoac") || categoryText.includes("jacket");

    case "shirt":
      return categoryText.includes("so mi") || categoryText.includes("shirt");

    case "ao-phong":
      return (
        categoryText.includes("ao phong") || categoryText.includes("ao-phong")
      );

    case "tshirt":
      return (
        categoryText.includes("ao thun") ||
        categoryText.includes("tshirt") ||
        categoryText.includes("t-shirt")
      );

    default:
      return true;
  }
}

// Lấy thông tin giá của sản phẩm
function getProductPricing(product: SaleProduct) {
  const pricing = product.minVariantPricing ?? product.pricing;

  const originalPrice = toNumber(
    pricing?.originalPrice ?? product.originalPrice ?? product.price,
  );

  const finalPrice = toNumber(
    pricing?.finalPrice ??
      product.finalPrice ??
      product.minVariantPrice ??
      product.price,
  );

  const discountPercent = toNumber(
    pricing?.discountPercent ?? product.salePercent,
  );

  return {
    originalPrice,
    finalPrice,
    discountPercent,
    isSale:
      product.isSale === true ||
      (originalPrice > 0 && finalPrice < originalPrice),
  };
}

export default function SalePage() {
  const [products, setProducts] = useState<SaleProduct[]>([]);

  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedSort, setSelectedSort] = useState("price_asc");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Trạng thái phân trang
  const [currentPage, setCurrentPage] = useState(1);

  // Lấy sản phẩm SALE từ API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchSaleProducts() {
      try {
        setIsLoading(true);
        setError("");

        // Các bộ lọc đặc biệt được xử lý ở frontend
        const apiSortBy =
          selectedSort === "under_99k" || selectedSort.startsWith("percent_")
            ? "newest"
            : selectedSort;

        const params = new URLSearchParams({
          page: "1",
          limit: "100",
          sortBy: apiSortBy,
        });

        const response = await fetch(
          `/api/products/sale?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Không thể tải sản phẩm SALE.");
        }

        const saleProducts = result.data ?? result.products;

        if (!Array.isArray(saleProducts)) {
          throw new Error("Dữ liệu sản phẩm SALE từ API không đúng định dạng.");
        }

        setProducts(saleProducts);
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
          setIsLoading(false);
        }
      }
    }

    fetchSaleProducts();

    return () => controller.abort();
  }, [selectedSort]);

  // Lọc sản phẩm theo danh mục và điều kiện SALE
  const displayedProducts = useMemo(() => {
    let result = products.filter((product) =>
      matchesCategory(product, activeCategory),
    );

    // Sale từ 99k
    if (selectedSort === "under_99k") {
      result = result.filter((product) => {
        const { finalPrice } = getProductPricing(product);
        return finalPrice <= 99000;
      });
    }

    // Sale theo phần trăm
    if (selectedSort.startsWith("percent_")) {
      const requiredPercent = Number(selectedSort.replace("percent_", ""));

      result = result.filter((product) => {
        const { discountPercent, isSale } = getProductPricing(product);

        return isSale && discountPercent >= requiredPercent;
      });
    }

    return result;
  }, [products, activeCategory, selectedSort]);

  // Tổng số trang
  const totalPages = Math.ceil(displayedProducts.length / PAGE_SIZE);

  // Lấy sản phẩm của trang hiện tại
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;

    return displayedProducts.slice(startIndex, endIndex);
  }, [displayedProducts, currentPage]);

  // Tạo danh sách số trang
  const pageNumbers = useMemo(() => {
    const pages: number[] = [];

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (currentPage <= 2) {
      endPage = Math.min(totalPages, 5);
    }

    if (currentPage >= totalPages - 1) {
      startPage = Math.max(1, totalPages - 4);
    }

    for (let page = startPage; page <= endPage; page++) {
      pages.push(page);
    }

    return pages;
  }, [currentPage, totalPages]);

  // Chuyển danh mục
  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  // Chuyển kiểu sắp xếp
  const handleSortChange = (sort: string) => {
    setSelectedSort(sort);
    setCurrentPage(1);
  };

  // Chuyển trang
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

    const section = document.querySelector(".section-three");

    if (section) {
      const top = section.getBoundingClientRect().top + window.scrollY - 100;

      window.scrollTo({
        top,
        behavior: "smooth",
      });
    }
  };

  // Nhãn sắp xếp hiện tại
  const selectedSortLabel =
    SORT_OPTIONS.find((option) => option.value === selectedSort)?.label ??
    "Giá thấp nhất";

  // Vị trí sản phẩm đang hiển thị
  const startItem =
    displayedProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(currentPage * PAGE_SIZE, displayedProducts.length);

  return (
    <div className="SalePage">
      {/* Section 1: Tiêu đề */}
      <div className="section-one">
        <div className="container-one">
          <div className="inner-wrap">
            <h1>SALE</h1>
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
                  Sale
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
            {/* Tabs danh mục */}
            <ul className="nav nav-underline inner-tabs" role="tablist">
              {CATEGORY_TABS.map((category) => (
                <li
                  className="nav-item"
                  role="presentation"
                  key={category.value}
                >
                  <button
                    type="button"
                    className={`nav-link ${
                      activeCategory === category.value ? "active" : ""
                    }`}
                    onClick={() => handleCategoryChange(category.value)}
                    role="tab"
                    aria-selected={activeCategory === category.value}
                  >
                    {category.label}
                  </button>
                </li>
              ))}
            </ul>

            {/* Sắp xếp */}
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
                <span>{selectedSortLabel}</span>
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
              {isLoading ? (
                <div className="py-5 text-center">
                  Đang tải sản phẩm SALE...
                </div>
              ) : error ? (
                <div className="py-5 text-center text-danger">{error}</div>
              ) : displayedProducts.length > 0 ? (
                <div className="row g-4">
                  {paginatedProducts.map((product) => {
                    const {
                      originalPrice,
                      finalPrice,
                      discountPercent,
                      isSale,
                    } = getProductPricing(product);

                    const cardProduct: ProductCardData = {
                      ...product,
                      price: originalPrice,
                      originalPrice,
                      finalPrice,
                      salePercent: discountPercent,
                      isSale,
                    };

                    return (
                      <div
                        key={product.id}
                        className="col-xl-3 col-lg-4 col-md-6 col-12"
                      >
                        <ProductCard product={cardProduct} />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-5 text-center">
                  Hiện chưa có sản phẩm SALE trong danh mục này.
                </div>
              )}
            </div>

            {/* Phân trang */}
            {!isLoading && !error && displayedProducts.length > 0 && (
              <div className="sale-pagination">
                <div className="sale-pagination-info">
                  Hiển thị {startItem} - {endItem} trong tổng số{" "}
                  {displayedProducts.length} sản phẩm
                </div>

                {totalPages > 1 && (
                  <nav aria-label="Phân trang sản phẩm SALE">
                    <ul className="pagination justify-content-center">
                      {/* Trang trước */}
                      <li
                        className={`page-item ${
                          currentPage === 1 ? "disabled" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="page-link"
                          disabled={currentPage === 1}
                          onClick={() => handlePageChange(currentPage - 1)}
                        >
                          &laquo;
                        </button>
                      </li>

                      {/* Số trang */}
                      {pageNumbers.map((page) => (
                        <li
                          key={page}
                          className={`page-item ${
                            currentPage === page ? "active" : ""
                          }`}
                        >
                          <button
                            type="button"
                            className="page-link"
                            onClick={() => handlePageChange(page)}
                            aria-current={
                              currentPage === page ? "page" : undefined
                            }
                          >
                            {page}
                          </button>
                        </li>
                      ))}

                      {/* Trang sau */}
                      <li
                        className={`page-item ${
                          currentPage === totalPages ? "disabled" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="page-link"
                          disabled={currentPage === totalPages}
                          onClick={() => handlePageChange(currentPage + 1)}
                        >
                          &raquo;
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
