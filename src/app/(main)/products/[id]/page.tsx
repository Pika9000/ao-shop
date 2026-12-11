"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Keyboard, Pagination, Navigation } from "swiper/modules";
import { useCart } from "@/contexts/CartContext";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "./details-products.css";

// Kiểu dữ liệu biến thể sản phẩm
interface ProductVariant {
  id: string;
  size: string;
  color: string;
  sku: string;
  stockQuantity: number;
  price: string | number | null;
}

// Kiểu dữ liệu sản phẩm
interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string | number;
  imageUrl: string | null;

  categoryId: string;

  salePercent: string | number | null;
  saleStartAt: string | null;
  saleEndAt: string | null;

  category: {
    id: string;
    name: string;
    slug: string;
  };

  variants: ProductVariant[];
  totalStock: number;
  inStock: boolean;
}

// Kiểu dữ liệu API
interface ProductApiResponse {
  success: boolean;
  message?: string;
  data?: Product;
}

export default function ProductsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { addToCart } = useCart();

  const productId = params.id;

  // Thông tin sản phẩm
  const [product, setProduct] = useState<Product | null>(null);

  // Trạng thái tải dữ liệu
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lựa chọn màu sắc, size và số lượng
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Trạng thái thêm sản phẩm vào giỏ
  const [adding, setAdding] = useState(false);

  // 1. Lấy chi tiết sản phẩm từ API
  useEffect(() => {
    if (!productId) return;

    const controller = new AbortController();

    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/products/${productId}`, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const result: ProductApiResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Không thể lấy thông tin sản phẩm.",
          );
        }

        const productData = result.data;

        setProduct(productData);

        // Chọn màu sắc và size đầu tiên trong database
        if (productData.variants.length > 0) {
          const firstVariant = productData.variants[0];

          setSelectedColor(firstVariant.color);
          setSelectedSize(firstVariant.size);
        }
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

    fetchProduct();

    return () => controller.abort();
  }, [productId]);

  // 2. Lấy danh sách màu sắc không trùng nhau
  const colors = useMemo(() => {
    if (!product) return [];

    return Array.from(
      new Set(product.variants.map((variant) => variant.color)),
    );
  }, [product]);

  // 3. Lấy các size tương ứng với màu đang chọn
  const variantsByColor = useMemo(() => {
    if (!product) return [];

    return product.variants.filter(
      (variant) => variant.color === selectedColor,
    );
  }, [product, selectedColor]);

  // 4. Tìm biến thể theo màu và size
  const selectedVariant = useMemo(() => {
    return (
      variantsByColor.find((variant) => variant.size === selectedSize) || null
    );
  }, [variantsByColor, selectedSize]);

  // 5. Đổi màu sắc
  const handleColorChange = (color: string) => {
    setSelectedColor(color);

    // Chọn size đầu tiên của màu vừa chọn
    const firstVariant = product?.variants.find(
      (variant) => variant.color === color,
    );

    setSelectedSize(firstVariant?.size || "");
    setQuantity(1);
  };

  // 6. Đổi size
  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    setQuantity(1);
  };

  // 7. Tăng số lượng
  const handleIncrease = () => {
    if (!selectedVariant) return;

    if (quantity < selectedVariant.stockQuantity && quantity < 100) {
      setQuantity((prev) => prev + 1);
    }
  };

  // 8. Giảm số lượng
  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  // 9. Tính giá sản phẩm theo biến thể đang chọn
  const originalPrice =
    selectedVariant?.price != null
      ? Number(selectedVariant.price)
      : Number(product?.price || 0);

  // Kiểm tra thời gian SALE
  const now = new Date();
  const salePercent = Number(product?.salePercent ?? 0);

  const isSale =
    !!product &&
    salePercent > 0 &&
    salePercent <= 100 &&
    (!product.saleStartAt || new Date(product.saleStartAt) <= now) &&
    (!product.saleEndAt || new Date(product.saleEndAt) >= now);

  // Giá sau khi giảm
  const currentPrice = isSale
    ? Math.round(originalPrice * (1 - salePercent / 100))
    : originalPrice;

  // Số tiền được giảm
  const discountAmount = originalPrice - currentPrice;

  // 10. Định dạng tiền Việt Nam
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price) + "đ";
  };

  // 11. Thêm vào giỏ hàng hoặc mua ngay
  const handleAddToCart = async (buyNow = false) => {
    if (!product) return;

    if (!selectedVariant) {
      alert("Vui lòng chọn màu sắc và size sản phẩm.");
      return;
    }

    if (selectedVariant.stockQuantity <= 0) {
      alert("Biến thể sản phẩm này hiện đã hết hàng.");
      return;
    }

    if (quantity > selectedVariant.stockQuantity) {
      alert("Số lượng vượt quá tồn kho.");
      return;
    }

    // MUA NGAY: Không thêm sản phẩm vào giỏ hàng
    if (buyNow) {
      const searchParams = new URLSearchParams({
        mode: "direct",
        productId: product.id,
        variantId: selectedVariant.id,
        quantity: String(quantity),
      });

      router.push(`/buy-now?${searchParams.toString()}`);
      return;
    }

    // THÊM VÀO GIỎ
    try {
      setAdding(true);

      await addToCart(selectedVariant.id, quantity);
    } catch (err) {
      console.error("Lỗi thêm sản phẩm vào giỏ hàng:", err);
    } finally {
      setAdding(false);
    }
  };

  // Đang tải sản phẩm
  if (loading) {
    return (
      <div className="Products">
        <div className="container-product">
          <p>Đang tải thông tin sản phẩm...</p>
        </div>
      </div>
    );
  }

  // Có lỗi hoặc không tìm thấy sản phẩm
  if (error || !product) {
    return (
      <div className="Products">
        <div className="container-product">
          <p>{error || "Không tìm thấy sản phẩm."}</p>

          <button onClick={() => router.push("/products")}>
            Quay lại sản phẩm
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="Products">
      <div className="section-one-product">
        <div className="container-product">
          <div className="inner-wrap-product">
            <div className="inner-left-product">
              <div className="product-left">
                <Swiper
                  slidesPerView={1}
                  spaceBetween={30}
                  keyboard={{
                    enabled: true,
                  }}
                  pagination={{
                    clickable: true,
                  }}
                  navigation={true}
                  modules={[Keyboard, Pagination, Navigation]}
                  className="product-swiper"
                >
                  <SwiperSlide>
                    <img
                      src={product.imageUrl || "/images/placeholder.png"}
                      alt={product.name}
                    />
                  </SwiperSlide>
                </Swiper>
              </div>
            </div>

            <div className="inner-right">
              <div className="inner-title">
                <h5 className="title">{product.name}</h5>
              </div>

              <div className="inner-desc">
                <div className="inner-desc-left">
                  <div className="inner-material">
                    <div className="material">DANH MỤC</div>
                    <div className="desc-material">
                      {product.category?.name || "Chưa phân loại"}
                    </div>
                  </div>

                  <div className="inner-form">
                    <div className="form">MÃ SẢN PHẨM</div>
                    <div className="desc-form">{product.id}</div>
                  </div>
                </div>

                <div className="inner-desc-right">
                  <div className="inner-ingredient">
                    <div className="ingredient">TRẠNG THÁI</div>
                    <div className="desc-ingredient">
                      {product.inStock ? "Còn hàng" : "Hết hàng"}
                    </div>
                  </div>

                  <div className="inner-detail">
                    <div className="detail">TỔNG TỒN KHO</div>
                    <div className="desc-detail">{product.totalStock}</div>
                  </div>
                </div>
              </div>

              <div className="inner-price">
                {isSale ? (
                  <div className="product-sale-price">
                    <div className="product-sale-current">
                      {formatPrice(currentPrice)}
                    </div>

                    <div className="product-sale-info">
                      <span className="product-sale-original">
                        {formatPrice(originalPrice)}
                      </span>

                      <span className="product-sale-badge">
                        -{salePercent}%
                      </span>
                    </div>

                    <p className="product-sale-saving">
                      Bạn tiết kiệm {formatPrice(discountAmount)}
                    </p>
                  </div>
                ) : (
                  <div className="price">{formatPrice(originalPrice)}</div>
                )}
              </div>

              <div className="inner-color">
                <span>Màu sắc:</span>

                <select
                  value={selectedColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  disabled={colors.length === 0}
                >
                  {colors.length === 0 && (
                    <option value="">Không có màu sắc</option>
                  )}

                  {colors.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>

              <div className="inner-size">
                <div className="size">Size:</div>

                <ul>
                  {variantsByColor.map((variant) => (
                    <li
                      key={variant.id}
                      onClick={() => handleSizeChange(variant.size)}
                      className={selectedSize === variant.size ? "active" : ""}
                      style={{
                        cursor: "pointer",
                        opacity: variant.stockQuantity <= 0 ? 0.4 : 1,
                      }}
                      title={
                        variant.stockQuantity <= 0
                          ? "Hết hàng"
                          : `Còn ${variant.stockQuantity} sản phẩm`
                      }
                    >
                      {variant.size}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="inner-stock">
                Tồn kho: {selectedVariant ? selectedVariant.stockQuantity : 0}
              </div>

              <div className="inner-quantity">
                <div className="quantity">Số lượng</div>

                <div className="increase-decrease">
                  <button
                    type="button"
                    className="increase"
                    onClick={handleDecrease}
                    disabled={quantity <= 1}
                  >
                    -
                  </button>

                  <div className="numbers">{quantity}</div>

                  <button
                    type="button"
                    className="decrease"
                    onClick={handleIncrease}
                    disabled={
                      !selectedVariant ||
                      quantity >= selectedVariant.stockQuantity ||
                      quantity >= 100
                    }
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="inner-button">
                <button
                  type="button"
                  className="btn-add"
                  onClick={() => handleAddToCart(false)}
                  disabled={
                    adding ||
                    !selectedVariant ||
                    selectedVariant.stockQuantity <= 0
                  }
                >
                  {adding ? "Đang xử lý..." : "Thêm vào giỏ"}
                </button>

                <button
                  type="button"
                  className="btn-buy"
                  onClick={() => handleAddToCart(true)}
                  disabled={
                    adding ||
                    !selectedVariant ||
                    selectedVariant.stockQuantity <= 0
                  }
                >
                  Mua ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="section-two">
        <div className="inner-container-two">
          <div className="inner-wrap-two">
            <h2>Chi tiết sản phẩm</h2>

            <div className="inner-desc">
              {product.description ? (
                <p>{product.description}</p>
              ) : (
                <p>Chưa có mô tả cho sản phẩm này.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
