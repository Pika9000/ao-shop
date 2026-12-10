"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard, { ProductCardData } from "@/components/ProductCard";

type ApiProduct = {
  id: string;
  name: string;
  price: number | string;
  imageUrl?: string | null;
  isSale?: boolean;
  salePercent?: number | string | null;
  minVariantPrice?: number | string;
  minVariantPricing?: {
    originalPrice: number;
    finalPrice: number;
    discountAmount: number;
    discountPercent: number;
  };
  pricing?: {
    originalPrice: number;
    finalPrice: number;
    discountAmount: number;
    discountPercent: number;
  };
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const keyword = searchParams.get("q")?.trim() ?? "";

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [inputKeyword, setInputKeyword] = useState(keyword);
  const [page, setPage] = useState(1);

  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc">(
    "newest",
  );

  // Cập nhật ô tìm kiếm khi URL thay đổi
  useEffect(() => {
    setInputKeyword(keyword);
    setPage(1);
  }, [keyword]);

  // Gọi API tìm kiếm sản phẩm
  useEffect(() => {
    if (!keyword) {
      setProducts([]);
      setPagination(null);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          search: keyword,
          page: String(page),
          limit: "12",
          sortBy,
        });

        const response = await fetch(`/api/products?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Không thể tìm kiếm sản phẩm.");
        }

        const mappedProducts: ProductCardData[] = (
          result.data as ApiProduct[]
        ).map((item) => {
          const pricing = item.minVariantPricing ?? item.pricing;

          const originalPrice = Number(pricing?.originalPrice ?? item.price);

          const finalPrice = Number(
            pricing?.finalPrice ?? item.minVariantPrice ?? item.price,
          );

          const isSale = Boolean(item.isSale) && finalPrice < originalPrice;

          return {
            id: item.id,
            name: item.name,
            price: finalPrice,
            imageUrl: item.imageUrl ?? null,
            isSale,
            salePercent: isSale ? item.salePercent : null,
            originalPrice,
            finalPrice,
          };
        });

        setProducts(mappedProducts);
        setPagination(result.pagination ?? null);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setProducts([]);
        setPagination(null);

        setError(
          err instanceof Error ? err.message : "Đã xảy ra lỗi khi tìm kiếm.",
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
  }, [keyword, page, sortBy]);

  // Xử lý tìm kiếm
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const value = inputKeyword.trim();

    if (!value) return;

    router.push(`/search?q=${encodeURIComponent(value)}`);
  };

  // Chuyển trang
  const handlePageChange = (newPage: number) => {
    setPage(newPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="container py-5">
      {/* Tiêu đề và thanh tìm kiếm */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-2">
        {/* Tiêu đề bên trái */}
        <div>
          <h2 className="fw-bold mb-1">Tìm kiếm sản phẩm</h2>
        </div>

        {/* Thanh tìm kiếm và sắp xếp bên phải */}
        <div
          className="d-flex flex-wrap align-items-center gap-2 ms-auto"
          style={{ width: "min(100%, 620px)" }}
        >
          <form onSubmit={handleSearch} className="d-flex gap-2 flex-grow-1">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Tìm kiếm sản phẩm..."
              value={inputKeyword}
              onChange={(event) => setInputKeyword(event.target.value)}
            />

            <button
              type="submit"
              className="btn btn-dark btn-sm px-3"
              disabled={!inputKeyword.trim()}
              aria-label="Tìm kiếm"
            >
              <i className="fi fi-rr-search"></i>
            </button>
          </form>

          <select
            className="form-select form-select-sm"
            style={{ width: "160px" }}
            value={sortBy}
            onChange={(event) => {
              setSortBy(
                event.target.value as "newest" | "price_asc" | "price_desc",
              );
              setPage(1);
            }}
          >
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>
      </div>

      {/* Số lượng kết quả căn phải */}
      <div className="text-end mb-4">
        {!loading && pagination && keyword && (
          <small className="text-secondary">
            Tìm thấy {pagination.total} sản phẩm
          </small>
        )}

        {!keyword && (
          <small className="text-secondary">
            Tìm kiếm sản phẩm bạn yêu thích tại LUMEN
          </small>
        )}
      </div>

      {/* Đang tải */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-dark" role="status">
            <span className="visually-hidden">Đang tải...</span>
          </div>

          <p className="text-secondary mt-3 mb-0">Đang tìm kiếm sản phẩm...</p>
        </div>
      )}

      {/* Lỗi */}
      {!loading && error && (
        <div className="alert alert-danger text-center">{error}</div>
      )}

      {/* Chưa nhập từ khóa */}
      {!loading && !error && !keyword && (
        <div className="text-center py-5">
          <i className="fi fi-rr-search" style={{ fontSize: "48px" }}></i>

          <h5 className="mt-3">Bạn muốn tìm sản phẩm nào?</h5>

          <p className="text-secondary">
            Nhập tên sản phẩm vào thanh tìm kiếm để bắt đầu.
          </p>
        </div>
      )}

      {/* Không có kết quả */}
      {!loading && !error && keyword && products.length === 0 && (
        <div className="text-center py-5">
          <i className="fi fi-rr-box-open" style={{ fontSize: "48px" }}></i>

          <h5 className="mt-3">Không tìm thấy sản phẩm</h5>

          <p className="text-secondary">
            Không có sản phẩm phù hợp với từ khóa "{keyword}".
          </p>
        </div>
      )}

      {/* Danh sách sản phẩm */}
      {!loading && !error && products.length > 0 && (
        <>
          <div className="row g-3 g-md-4">
            {products.map((product) => (
              <div key={product.id} className="col-6 col-md-4 col-lg-3">
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {/* Phân trang */}
          {pagination && pagination.totalPages > 1 && (
            <div className="d-flex justify-content-center align-items-center gap-2 mt-5">
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                disabled={!pagination.hasPreviousPage}
                onClick={() => handlePageChange(page - 1)}
              >
                Trước
              </button>

              <span className="small">
                Trang {pagination.page} / {pagination.totalPages}
              </span>

              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                disabled={!pagination.hasNextPage}
                onClick={() => handlePageChange(page + 1)}
              >
                Sau
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container py-5 text-center">
          Đang tải trang tìm kiếm...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
