"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import "./style.css";

import Swiper from "swiper";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

import ProductSection from "@/components/ProductSection";

interface VoucherItem {
  id: string;
  code: string;
  title: string;
  condition: string;
  expiry: string;
  validFrom: string;
}

export default function Home() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // State lưu dữ liệu thật từ API
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [bestSellers, setBestSellers] = useState<any[]>([]);
  const [saleProducts, setSaleProducts] = useState<any[]>([]);

  // 1. Khởi tạo Swiper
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
      if (swiper) swiper.destroy();
    };
  }, []);

  // 2. Gọi API lấy Voucher và Sản phẩm thật
  useEffect(() => {
    async function fetchHomeData() {
      try {
        // Gọi song song API voucher và API products
        const [voucherRes, productRes] = await Promise.all([
          fetch("/api/vouchers"),
          fetch("/api/products?limit=24"),
        ]);

        // Xử lý dữ liệu Voucher
        if (voucherRes.ok) {
          const vJson = await voucherRes.json();
          const rawVouchers = Array.isArray(vJson)
            ? vJson
            : vJson.data || vJson.vouchers || [];

          const formattedVouchers = rawVouchers.slice(0, 6).map((v: any) => {
            const isPercent = String(v.discountType).includes("PERCENT");
            return {
              id: v.id,
              code: v.code,
              title: isPercent
                ? `GIẢM ${Number(v.discountValue)}%`
                : `GIẢM ${Number(v.discountValue).toLocaleString("vi-VN")}Đ`,
              condition: v.minOrderValue
                ? `Đơn tối thiểu ${Number(v.minOrderValue).toLocaleString("vi-VN")}đ`
                : "Áp dụng cho mọi đơn hàng",
              expiry: v.endDate
                ? new Date(v.endDate).toLocaleDateString("vi-VN")
                : "Không giới hạn",
              validFrom: v.startDate
                ? new Date(v.startDate).toLocaleDateString("vi-VN")
                : "Đang áp dụng",
            };
          });
          setVouchers(formattedVouchers);
        }

        // Xử lý dữ liệu Sản phẩm
        if (productRes.ok) {
          const pJson = await productRes.json();
          const rawProducts = Array.isArray(pJson)
            ? pJson
            : pJson.data || pJson.products || [];

          // Chuẩn hóa trường ảnh và giá cho khớp ProductSection
          const normalized = rawProducts.map((item: any) => ({
            ...item,
            price: Number(item.price),
            image: item.imageUrl || item.image || "/images/placeholder.png",
          }));

          // Chia danh sách sản phẩm vào 3 khu vực
          setNewArrivals(normalized.slice(0, 8));
          setBestSellers(
            normalized.slice(8, 16).length > 0
              ? normalized.slice(8, 16)
              : normalized.slice(0, 8),
          );

          const sales = normalized.filter(
            (p: any) =>
              p.category?.slug?.includes("sale") ||
              p.category?.name?.toLowerCase().includes("sale"),
          );
          setSaleProducts(
            sales.length > 0 ? sales.slice(0, 8) : normalized.slice(0, 8),
          );
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu trang chủ:", error);
      }
    }

    fetchHomeData();
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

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
      {/* KẾT THÚC BANNER LỚN */}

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
                    <img src="/images/box-1.png" alt="ảnh hộp quà" />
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
          </div>
        </div>
      </div>
      {/* KẾT THÚC MÃ KHUYẾN MÃI */}

      {/* 3. KHU VỰC HÀNG MỚI VỀ */}
      <ProductSection
        title="NEW ARRIVALS"
        subtitle="Hãy tạo nên phong cách riêng của bạn"
        products={newArrivals}
      />

      {/* Ảnh banner-2 */}
      <div className="section-three">
        <div className="container">
          <div className="inner-wrap">
            <Link href="#">
              <img src="/images/banner-1.png" alt="Ảnh banner" />
            </Link>
          </div>
        </div>
      </div>
      {/*Kết thúc Ảnh banner-2 */}

      {/* KHU VỰC BÁN CHẠY NHẤT */}
      <ProductSection
        title="BEST SELLERS"
        subtitle="Những thiết kế được yêu thích nhất tuần qua"
        products={bestSellers}
      />
      {/* Kết thúc KHU VỰC BÁN CHẠY NHẤT */}

      {/* Ảnh banner-3 */}
      <div className="section-three">
        <div className="container">
          <div className="inner-wrap">
            <Link href="#">
              <img src="/images/banner-0.png" alt="Ảnh banner" />
            </Link>
          </div>
        </div>
      </div>
      {/*Kết thúc Ảnh banner-3 */}

      {/* 4. KHU VỰC SALE (đã dùng saleProducts) */}
      <ProductSection
        title="SALE"
        subtitle="Ưu đãi có hạn — nhanh tay sở hữu"
        products={saleProducts}
      />
      {/* Kết thúc KHU VỰC SALE */}
    </>
  );
}
