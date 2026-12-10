"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import "./style.css";
import Swiper from "swiper";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import ProductSection from "@/components/ProductSection";

// ==============================
// TYPES
// ==============================

interface VoucherItem {
  id: string;
  code: string;
  title: string;
  condition: string;
  expiry: string;
  validFrom: string;
}

interface ApiVoucher {
  id: string;
  code: string;
  discountType: string;
  discountValue: number | string;
  minOrderValue?: number | string | null;
  startDate?: string | null;
  endDate?: string | null;
}

interface ProductItem {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  image?: string;
  originalPrice?: number | string;
  finalPrice?: number | string;
  salePercent?: number | string;
  isSale?: boolean;
  [key: string]: any;
}

// ==============================
// HELPER FUNCTIONS
// ==============================

// Lấy danh sách sản phẩm từ nhiều dạng response API
function extractProducts(result: any): any[] {
  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  if (Array.isArray(result?.products)) {
    return result.products;
  }

  return [];
}

// Chuẩn hóa dữ liệu sản phẩm
function normalizeProducts(products: any[]): ProductItem[] {
  return products.map((item) => {
    const pricing = item.minVariantPricing ?? item.pricing;

    const originalPrice = Number(
      pricing?.originalPrice ?? item.originalPrice ?? item.price ?? 0,
    );

    const finalPrice = Number(
      pricing?.finalPrice ??
        item.finalPrice ??
        item.minVariantPrice ??
        item.price ??
        0,
    );

    const discountPercent = Number(
      pricing?.discountPercent ??
        item.salePercent ??
        (originalPrice > finalPrice && originalPrice > 0
          ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
          : 0),
    );

    const isSale =
      item.isSale === true || (originalPrice > 0 && finalPrice < originalPrice);

    return {
      ...item,
      price: originalPrice,
      originalPrice,
      finalPrice,
      salePercent: discountPercent,
      isSale,
      image: item.imageUrl || item.image || "/images/placeholder.png",
    };
  });
}

// Kiểm tra sản phẩm có đang SALE hay không
function isSaleProduct(product: ProductItem): boolean {
  const originalPrice = Number(product.originalPrice ?? product.price ?? 0);

  const finalPrice = Number(product.finalPrice ?? product.price ?? 0);

  return (
    product.isSale === true || (originalPrice > 0 && finalPrice < originalPrice)
  );
}

// Lọc sản phẩm không SALE
function filterNonSaleProducts(products: ProductItem[]): ProductItem[] {
  return products.filter((product) => !isSaleProduct(product));
}

// Lọc sản phẩm không trùng ID với danh sách đã có
function removeDuplicateProducts(
  products: ProductItem[],
  excludedIds: Set<string>,
): ProductItem[] {
  return products.filter((product) => !excludedIds.has(product.id));
}

// Bổ sung sản phẩm từ danh sách dự phòng
function fillMissingProducts(
  mainProducts: ProductItem[],
  backupProducts: ProductItem[],
  excludedIds: Set<string>,
  limit = 8,
): ProductItem[] {
  const result: ProductItem[] = [];
  const usedIds = new Set(excludedIds);

  // Ưu tiên sản phẩm từ danh sách chính
  for (const product of mainProducts) {
    if (result.length >= limit) break;

    if (!usedIds.has(product.id)) {
      result.push(product);
      usedIds.add(product.id);
    }
  }

  // Nếu chưa đủ thì lấy từ danh sách dự phòng
  for (const product of backupProducts) {
    if (result.length >= limit) break;

    if (!usedIds.has(product.id)) {
      result.push(product);
      usedIds.add(product.id);
    }
  }

  return result;
}

// Định dạng voucher từ API
function normalizeVouchers(vouchers: ApiVoucher[]): VoucherItem[] {
  return vouchers.slice(0, 6).map((voucher) => {
    const isPercent = voucher.discountType === "PERCENTAGE";

    return {
      id: voucher.id,
      code: voucher.code,

      title: isPercent
        ? `GIẢM ${Number(voucher.discountValue)}%`
        : `GIẢM ${Number(voucher.discountValue).toLocaleString("vi-VN")}Đ`,

      condition: voucher.minOrderValue
        ? `Đơn tối thiểu ${Number(voucher.minOrderValue).toLocaleString(
            "vi-VN",
          )}đ`
        : "Áp dụng cho mọi đơn hàng",

      expiry: voucher.endDate
        ? new Date(voucher.endDate).toLocaleDateString("vi-VN")
        : "Không giới hạn",

      validFrom: voucher.startDate
        ? new Date(voucher.startDate).toLocaleDateString("vi-VN")
        : "Đang áp dụng",
    };
  });
}

// ==============================
// HOME COMPONENT
// ==============================

export default function Home() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [newArrivals, setNewArrivals] = useState<ProductItem[]>([]);
  const [bestSellers, setBestSellers] = useState<ProductItem[]>([]);
  const [saleProducts, setSaleProducts] = useState<ProductItem[]>([]);

  // ==============================
  // 1. KHỞI TẠO SWIPER
  // ==============================

  useEffect(() => {
    const swiper = new Swiper(".mySwiper", {
      modules: [Pagination, Autoplay],
      pagination: {
        el: ".swiper-pagination",
        dynamicBullets: true,
      },
      autoplay: {
        delay: 10000,
        disableOnInteraction: false,
      },
    });

    return () => {
      swiper.destroy();
    };
  }, []);

  // ==============================
  // 2. LẤY DỮ LIỆU TRANG CHỦ
  // ==============================

  useEffect(() => {
    const controller = new AbortController();

    async function fetchJson(url: string) {
      const response = await fetch(url, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      const text = await response.text();

      let result: any;

      try {
        result = JSON.parse(text);
      } catch {
        console.error("API KHÔNG TRẢ VỀ JSON:", {
          url,
          status: response.status,
          statusText: response.statusText,
          response: text.slice(0, 500),
        });

        throw new Error(`API ${url} trả về dữ liệu không phải JSON.`);
      }

      if (!response.ok) {
        throw new Error(result.message || `Lỗi API ${url}: ${response.status}`);
      }

      return result;
    }

    // Mỗi API được xử lý riêng
    async function fetchSafe(url: string) {
      try {
        return await fetchJson(url);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          throw error;
        }

        console.error(`Không thể tải API ${url}:`, error);
        return null;
      }
    }

    async function fetchHomeData() {
      try {
        const [voucherResult, newestResult, bestSellerResult, saleResult] =
          await Promise.all([
            fetchSafe("/api/voucher/home"),

            // NEW ARRIVALS
            fetchSafe("/api/products?page=1&limit=30&sortBy=newest"),

            // BEST SELLERS
            fetchSafe("/api/products?page=1&limit=30&sortBy=best_selling"),

            // SALE
            fetchSafe("/api/products/sale?page=1&limit=30&sortBy=newest"),
          ]);

        if (controller.signal.aborted) return;

        // ==========================
        // 1. VOUCHER
        // ==========================

        const rawVouchers: ApiVoucher[] = Array.isArray(voucherResult?.vouchers)
          ? voucherResult.vouchers
          : [];

        setVouchers(normalizeVouchers(rawVouchers));

        // ==========================
        // 2. CHUẨN BỊ DỮ LIỆU
        // ==========================

        const newestProducts = normalizeProducts(extractProducts(newestResult));

        const bestSellerProducts = normalizeProducts(
          extractProducts(bestSellerResult),
        );

        const saleProductList = normalizeProducts(extractProducts(saleResult));

        // ==========================
        // 3. NEW ARRIVALS
        // ==========================

        // Chỉ lấy sản phẩm mới nhất không SALE
        const newestNonSale = filterNonSaleProducts(newestProducts);

        const finalNewArrivals = newestNonSale.slice(0, 8);

        setNewArrivals(finalNewArrivals);

        // Lưu ID sản phẩm NEW ARRIVALS
        const newestIds = new Set(
          finalNewArrivals.map((product) => product.id),
        );

        // ==========================
        // 4. BEST SELLERS
        // ==========================

        // Không SALE và không trùng NEW ARRIVALS
        const bestSellerNonSale = filterNonSaleProducts(bestSellerProducts);

        const bestSellerUnique = removeDuplicateProducts(
          bestSellerNonSale,
          newestIds,
        );

        // Danh sách dự phòng cũng phải không SALE
        // và không trùng NEW ARRIVALS
        const newestBackup = removeDuplicateProducts(newestNonSale, newestIds);

        const finalBestSellers = fillMissingProducts(
          bestSellerUnique,
          newestBackup,
          newestIds,
          8,
        );

        setBestSellers(finalBestSellers);

        // Lưu ID sản phẩm BEST SELLERS
        const bestSellerIds = new Set(
          finalBestSellers.map((product) => product.id),
        );

        // ==========================
        // 5. SALE
        // ==========================

        // Chỉ lấy sản phẩm đang SALE
        const actualSaleProducts = saleProductList.filter((product) =>
          isSaleProduct(product),
        );

        // Loại sản phẩm đã xuất hiện trong NEW ARRIVALS
        // và BEST SELLERS
        const excludedSaleIds = new Set([...newestIds, ...bestSellerIds]);

        const uniqueSaleProducts = removeDuplicateProducts(
          actualSaleProducts,
          excludedSaleIds,
        );

        setSaleProducts(uniqueSaleProducts.slice(0, 8));
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Lỗi tải dữ liệu trang chủ:", error);
      }
    }

    fetchHomeData();

    return () => {
      controller.abort();
    };
  }, []);

  // ==============================
  // 3. SAO CHÉP MÃ VOUCHER
  // ==============================

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);

      setTimeout(() => {
        setCopiedCode(null);
      }, 2000);
    } catch (error) {
      console.error("Không thể sao chép voucher:", error);
    }
  };

  // ==============================
  // 4. GIAO DIỆN
  // ==============================

  return (
    <>
      {/* 1. ẢNH BANNER LỚN */}
      <div className="section-banner">
        <div className="swiper mySwiper">
          <div className="swiper-wrapper">
            <div className="swiper-slide">
              <img src="/images/banner-0.png" alt="Banner khuyến mãi 1" />
            </div>

            <div className="swiper-slide">
              <img src="/images/banner-1.png" alt="Banner khuyến mãi 2" />
            </div>

            <div className="swiper-slide">
              <img src="/images/banner-2.png" alt="Banner khuyến mãi 3" />
            </div>
          </div>

          <div className="swiper-pagination"></div>
        </div>
      </div>

      {/* 2. MÃ KHUYẾN MÃI */}
      <div className="section-one">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <h2 className="inner-header">VOUCHER</h2>
            </div>
          </div>

          <div className="row">
            {vouchers.map((voucher) => (
              <div key={voucher.id} className="col-xl-4 col-lg-6 col-md-6">
                <div className="inner-wrap">
                  <div className="inner-left">
                    <img src="/images/box-1.png" alt="Ảnh hộp quà" />
                  </div>

                  <div className="inner-right">
                    <div className="box-top">
                      <h4 className="header-box">{voucher.title}</h4>

                      <p className="desc">
                        {voucher.condition}
                        <br />
                        HSD: {voucher.expiry}
                      </p>
                    </div>

                    <div className="box-bot">
                      <Link
                        href="#"
                        className="link-voucher"
                        data-bs-toggle="modal"
                        data-bs-target={`#modal-${voucher.id}`}
                        onClick={(e) => e.preventDefault()}
                      >
                        Chi tiết
                      </Link>

                      <div
                        className="modal fade"
                        id={`modal-${voucher.id}`}
                        data-bs-backdrop="static"
                        data-bs-keyboard="false"
                        tabIndex={-1}
                        aria-labelledby={`modalLabel-${voucher.id}`}
                        aria-hidden="true"
                      >
                        <div className="modal-dialog">
                          <div className="modal-content">
                            <div className="modal-header">
                              <h1
                                className="modal-title fs-5"
                                id={`modalLabel-${voucher.id}`}
                              >
                                {voucher.title} ({voucher.code})
                              </h1>

                              <button
                                type="button"
                                className="btn-close"
                                data-bs-dismiss="modal"
                                aria-label="Close"
                              ></button>
                            </div>

                            <div className="modal-body">
                              Áp dụng từ:
                              <br />
                              {voucher.validFrom}
                              <br />
                              {voucher.condition}
                            </div>

                            <div className="modal-footer">
                              <button
                                type="button"
                                className="btn btn-secondary"
                                data-bs-dismiss="modal"
                              >
                                Đóng
                              </button>

                              <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => handleCopyCode(voucher.code)}
                              >
                                {copiedCode === voucher.code
                                  ? "Đã chép"
                                  : "Sao chép"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleCopyCode(voucher.code)}
                      >
                        {copiedCode === voucher.code ? "Đã chép" : "Sao chép"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {vouchers.length === 0 && (
              <div className="col-12 text-center">
                <p>Hiện chưa có voucher khả dụng.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. NEW ARRIVALS */}
      <ProductSection
        title="NEW ARRIVALS"
        subtitle="Hãy tạo nên phong cách riêng của bạn"
        products={newArrivals}
      />

      {/* BANNER 2 */}
      <div className="section-three">
        <div className="container">
          <div className="inner-wrap">
            <Link href="#">
              <img src="/images/banner-1.png" alt="Ảnh banner" />
            </Link>
          </div>
        </div>
      </div>

      {/* 4. BEST SELLERS */}
      <ProductSection
        title="BEST SELLERS"
        subtitle="Những thiết kế được yêu thích nhất tuần qua"
        products={bestSellers}
      />

      {/* BANNER 3 */}
      <div className="section-three">
        <div className="container">
          <div className="inner-wrap">
            <Link href="#">
              <img src="/images/banner-0.png" alt="Ảnh banner" />
            </Link>
          </div>
        </div>
      </div>

      {/* 5. SALE */}
      <ProductSection
        title="SALE"
        subtitle="Ưu đãi có hạn — nhanh tay sở hữu"
        products={saleProducts}
      />
    </>
  );
}
