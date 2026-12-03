"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCart } from "@/contexts/CartContext";
import "./cart.css";

export default function CartPage() {
  const { status } = useSession();

  const {
    cart,
    cartItems,
    cartCount,
    cartTotal,
    loadingCart,
    updateCartItem,
    removeCartItem,
  } = useCart();

  const formatPrice = (price: number) => {
    return `${price.toLocaleString("vi-VN")}đ`;
  };

  const handleDecrease = async (itemId: string, quantity: number) => {
    await updateCartItem(itemId, quantity - 1);
  };

  const handleIncrease = async (
    itemId: string,
    quantity: number,
    stockQuantity: number,
  ) => {
    if (quantity >= stockQuantity) {
      alert(`Sản phẩm chỉ còn ${stockQuantity} sản phẩm trong kho.`);
      return;
    }

    await updateCartItem(itemId, quantity + 1);
  };

  const handleRemove = async (itemId: string) => {
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?",
    );

    if (!confirmed) return;

    await removeCartItem(itemId);
  };

  // Đang kiểm tra trạng thái đăng nhập
  if (status === "loading" || loadingCart) {
    return (
      <main className="shopping-cart">
        <p className="cart-loading">Đang tải giỏ hàng...</p>
      </main>
    );
  }

  // Chưa đăng nhập
  if (status === "unauthenticated") {
    return (
      <main className="shopping-cart">
        <h4>GIỎ HÀNG</h4>

        <div className="cart-empty">
          <p>Bạn cần đăng nhập để sử dụng giỏ hàng.</p>

          <Link href="/login" className="cart-login-btn">
            Đăng nhập
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="shopping-cart">
      <div className="cart-heading">
        <h4>GIỎ HÀNG</h4>
        <span>{cartCount} sản phẩm</span>
      </div>

      {cartItems.length === 0 ? (
        <div className="cart-empty">
          <p>Giỏ hàng của bạn đang trống.</p>

          <Link href="/products" className="cart-continue-btn">
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {cartItems.map((item) => (
              <div className="item-cart" key={item.id}>
                <div className="cart-product">
                  <Link href={`/products/${item.product.id}`}>
                    <img
                      src={item.product.imageUrl || "/images/placeholder.png"}
                      alt={item.product.name}
                      className="cart-product-image"
                    />
                  </Link>

                  <div className="cart-product-info">
                    <Link
                      href={`/products/${item.product.id}`}
                      className="cart-product-name"
                    >
                      {item.product.name}
                    </Link>

                    <p>Màu sắc: {item.variant.color}</p>

                    <p>Kích thước: {item.variant.size}</p>

                    <div className="cart-product-price">
                      {item.isSale ? (
                        <>
                          <div className="cart-sale-prices">
                            <strong className="cart-sale-final">
                              {formatPrice(item.unitPrice)}
                            </strong>

                            <span className="cart-sale-original">
                              {formatPrice(item.originalUnitPrice)}
                            </span>

                            <span className="cart-sale-badge">
                              -{item.discountPercent}%
                            </span>
                          </div>

                          <p className="cart-sale-saving">
                            Tiết kiệm {formatPrice(item.discountAmount)}
                          </p>
                        </>
                      ) : (
                        <strong>{formatPrice(item.unitPrice)}</strong>
                      )}
                    </div>

                    {item.isOutOfStock && (
                      <p className="cart-stock-warning">
                        Số lượng trong giỏ vượt quá tồn kho hiện tại.
                      </p>
                    )}
                  </div>
                </div>

                <div className="cart-item-actions">
                  <div className="cart-quantity">
                    <button
                      type="button"
                      onClick={() => handleDecrease(item.id, item.quantity)}
                      aria-label="Giảm số lượng"
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() =>
                        handleIncrease(
                          item.id,
                          item.quantity,
                          item.stockQuantity,
                        )
                      }
                      disabled={item.quantity >= item.stockQuantity}
                      aria-label="Tăng số lượng"
                    >
                      +
                    </button>
                  </div>

                  <strong className="cart-line-total">
                    {formatPrice(item.lineTotal)}
                  </strong>

                  <button
                    type="button"
                    className="cart-remove-btn"
                    onClick={() => handleRemove(item.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="cart-summary-row">
              <span>Tổng số lượng</span>
              <strong>{cartCount} sản phẩm</strong>
            </div>

            <div className="cart-summary-row">
              <span>Tổng tiền gốc</span>
              <strong>{formatPrice(cart.originalSubtotal)}</strong>
            </div>

            <div className="cart-summary-row">
              <span>Tiết kiệm từ SALE</span>
              <strong className="cart-sale-saving">
                -{formatPrice(cart.totalSavings)}
              </strong>
            </div>

            <div className="cart-summary-row">
              <span>Tạm tính</span>
              <strong>{formatPrice(cartTotal)}</strong>
            </div>

            <p className="cart-summary-note">
              Phí vận chuyển và khuyến mãi sẽ được tính ở bước thanh toán.
            </p>

            <button
              type="button"
              className="cart-checkout-btn"
              onClick={() =>
                alert("Chức năng thanh toán sẽ được triển khai sau.")
              }
            >
              Tiến hành đặt hàng
            </button>
          </div>
        </>
      )}
    </main>
  );
}
