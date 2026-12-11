"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCart } from "@/contexts/CartContext";
import { useRouter } from "next/navigation";
import "./cart.css";

export default function CartPage() {
  const { status } = useSession();
  const router = useRouter();

  const { cartItems, cartCount, loadingCart, updateCartItem, removeCartItem } =
    useCart();

  // Danh sách sản phẩm được chọn
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Modal xác nhận xóa
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [isDeleteAll, setIsDeleteAll] = useState(false);

  // Khởi tạo: mặc định chọn tất cả sản phẩm
  useEffect(() => {
    const currentIds = cartItems.map((item) => item.id);

    if (!hasInitialized) {
      setSelectedIds(currentIds);
      setHasInitialized(true);
      return;
    }

    setSelectedIds((prev) => prev.filter((id) => currentIds.includes(id)));
  }, [cartItems, hasInitialized]);

  // Định dạng tiền
  const formatPrice = (price: number) => {
    return `${price.toLocaleString("vi-VN")}đ`;
  };

  // Kiểm tra sản phẩm được chọn
  const isSelected = (itemId: string) => {
    return selectedIds.includes(itemId);
  };

  // Chọn hoặc bỏ chọn một sản phẩm
  const handleSelectItem = (itemId: string) => {
    setSelectedIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId],
    );
  };

  // Kiểm tra tất cả sản phẩm đã được chọn chưa
  const isAllSelected =
    cartItems.length > 0 &&
    cartItems.every((item) => selectedIds.includes(item.id));

  // Chọn hoặc bỏ chọn tất cả
  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cartItems.map((item) => item.id));
    }
  };

  // Danh sách sản phẩm được chọn
  const selectedItems = cartItems.filter((item) =>
    selectedIds.includes(item.id),
  );

  // Tổng số lượng sản phẩm được chọn
  const selectedCount = selectedItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  // Tổng tiền gốc
  const selectedOriginalTotal = selectedItems.reduce(
    (total, item) => total + item.originalLineTotal,
    0,
  );

  // Tổng tiền tiết kiệm
  const selectedSavings = selectedItems.reduce(
    (total, item) => total + item.discountAmount,
    0,
  );

  // Tổng tiền sau giảm giá
  const selectedTotal = selectedItems.reduce(
    (total, item) => total + item.lineTotal,
    0,
  );

  // Giảm số lượng
  const handleDecrease = async (itemId: string, quantity: number) => {
    if (quantity <= 1) return;

    await updateCartItem(itemId, quantity - 1);
  };

  // Tăng số lượng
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

  // Mở modal xác nhận xóa một sản phẩm
  const handleRemoveClick = (itemId: string) => {
    setIsDeleteAll(false);
    setItemToDelete(itemId);
    setIsModalOpen(true);
  };

  // Mở modal xác nhận xóa tất cả
  const handleDeleteAllClick = () => {
    if (cartItems.length === 0) return;

    setIsDeleteAll(true);
    setItemToDelete(null);
    setIsModalOpen(true);
  };

  // Xác nhận xóa
  const handleConfirmDelete = async () => {
    try {
      if (isDeleteAll) {
        await Promise.all(cartItems.map((item) => removeCartItem(item.id)));

        setSelectedIds([]);
      } else if (itemToDelete) {
        await removeCartItem(itemToDelete);

        setSelectedIds((prev) => prev.filter((id) => id !== itemToDelete));
      }

      setIsModalOpen(false);
      setItemToDelete(null);
      setIsDeleteAll(false);
    } catch (error) {
      console.error("Lỗi khi xóa sản phẩm:", error);
      alert("Không thể xóa sản phẩm. Vui lòng thử lại.");
    }
  };

  // Đóng modal xác nhận xóa
  const handleCancelDelete = () => {
    setIsModalOpen(false);
    setItemToDelete(null);
    setIsDeleteAll(false);
  };

  // Chuyển sang trang thanh toán
  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      alert("Vui lòng chọn ít nhất một sản phẩm để thanh toán.");
      return;
    }

    const hasOutOfStock = selectedItems.some((item) => item.isOutOfStock);

    if (hasOutOfStock) {
      alert("Vui lòng kiểm tra lại số lượng sản phẩm vượt quá tồn kho.");
      return;
    }

    const itemIds = selectedItems.map((item) => item.id).join(",");

    router.push(`/buy-now?items=${encodeURIComponent(itemIds)}`);
  };

  // Đang tải dữ liệu
  if (status === "loading" || loadingCart) {
    return (
      <main className="CartPage">
        <p className="cart-loading">Đang tải giỏ hàng...</p>
      </main>
    );
  }

  // Chưa đăng nhập
  if (status === "unauthenticated") {
    return (
      <main className="CartPage">
        <div className="section-two">
          <div className="container-two">
            <div className="inner-wrap">
              <h1>Giỏ hàng</h1>

              <div className="cart-empty">
                <p>Bạn cần đăng nhập để sử dụng giỏ hàng.</p>

                <Link href="/login" className="cart-login-btn">
                  Đăng nhập
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="CartPage">
      {/* PHẦN 1: TIẾP TỤC MUA SẮM */}
      <div className="section-one">
        <div className="container-one">
          <div className="inner-wrap">
            <Link href="/products" className="inner-return">
              <i className="fi fi-rr-arrow-left"></i>
              <span className="label">Tiếp tục mua sắm</span>
            </Link>
          </div>
        </div>
      </div>

      {/* PHẦN 2: DANH SÁCH GIỎ HÀNG */}
      <div className="section-two">
        <div className="container-two">
          <div className="inner-wrap">
            <h1>Giỏ hàng</h1>

            <div className="inner-total-products">
              <div className="inner-total-1">
                {cartCount} sản phẩm trong giỏ hàng
              </div>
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
                {/* DANH SÁCH SẢN PHẨM */}
                <div className="inner-products-list">
                  {cartItems.map((item) => (
                    <div className="inner-products" key={item.id}>
                      {/* BÊN TRÁI: THÔNG TIN SẢN PHẨM */}
                      <div className="inner-products-left">
                        <div className="inner-check">
                          <input
                            type="checkbox"
                            checked={isSelected(item.id)}
                            onChange={() => handleSelectItem(item.id)}
                            aria-label={`Chọn ${item.product.name}`}
                          />
                        </div>

                        <div className="inner-image">
                          <Link href={`/products/${item.product.id}`}>
                            <img
                              src={
                                item.product.imageUrl ||
                                "/images/placeholder.png"
                              }
                              alt={item.product.name}
                            />
                          </Link>
                        </div>

                        <div className="inner-infor">
                          <h6>
                            <Link href={`/products/${item.product.id}`}>
                              {item.product.name}
                            </Link>
                          </h6>

                          <div className="inner-variants">
                            <div className="inner-color">
                              <span>Màu sắc: </span>
                              <strong>{item.variant.color}</strong>
                            </div>

                            <div className="inner-size">
                              <span>Size: </span>
                              <strong>{item.variant.size}</strong>
                            </div>
                          </div>

                          {/* GIÁ SẢN PHẨM */}
                          <div className="inner-product-price">
                            {item.isSale ? (
                              <>
                                <div className="inner-sale-prices">
                                  <strong className="inner-sale-final">
                                    {formatPrice(item.unitPrice)}
                                  </strong>

                                  <span className="inner-sale-original">
                                    {formatPrice(item.originalUnitPrice)}
                                  </span>

                                  <span className="inner-sale-badge">
                                    -{item.discountPercent}%
                                  </span>
                                </div>

                                <p className="inner-sale-saving">
                                  Tiết kiệm {formatPrice(item.discountAmount)}
                                </p>
                              </>
                            ) : (
                              <strong>{formatPrice(item.unitPrice)}</strong>
                            )}
                          </div>

                          {item.isOutOfStock && (
                            <p className="inner-stock-warning">
                              Số lượng trong giỏ vượt quá tồn kho hiện tại.
                            </p>
                          )}
                        </div>
                      </div>

                      {/* BÊN PHẢI: SỐ LƯỢNG, GIÁ, XÓA */}
                      <div className="inner-products-right">
                        <div className="inner-quantity">
                          <button
                            type="button"
                            onClick={() =>
                              handleDecrease(item.id, item.quantity)
                            }
                            disabled={item.quantity <= 1}
                          >
                            −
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
                          >
                            +
                          </button>
                        </div>

                        <div className="inner-price">
                          {formatPrice(item.lineTotal)}
                        </div>

                        <button
                          type="button"
                          className="inner-close"
                          onClick={() => handleRemoveClick(item.id)}
                          aria-label="Xóa sản phẩm"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* PHẦN 3: THANH TOÁN */}
      {cartItems.length > 0 && (
        <div className="bottom-total">
          <div className="inner-checkout">
            {/* VOUCHER */}
            <div className="inner-voucher">
              <div className="inner-voucher-wrap">
                <div className="inner-voucher-label">
                  <i className="fi fi-rr-ticket"></i>
                  <span>Lumen Voucher</span>
                </div>

                <button
                  type="button"
                  className="inner-voucher-select"
                  data-bs-toggle="modal"
                  data-bs-target="#voucherModal"
                >
                  Chọn hoặc nhập mã
                </button>
              </div>
            </div>

            {/* CHỌN TẤT CẢ VÀ TỔNG TIỀN */}
            <div className="inner-checkout-bottom">
              <div className="inner-select-all">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={handleSelectAll}
                />

                <span>Chọn tất cả ({cartItems.length})</span>

                <button
                  type="button"
                  className="inner-delete"
                  onClick={handleDeleteAllClick}
                >
                  Xóa
                </button>
              </div>

              <div className="inner-checkout-right">
                <div className="inner-total-price">
                  <div>Sản phẩm đã chọn: {selectedCount}</div>

                  <div>Tổng tiền gốc: {formatPrice(selectedOriginalTotal)}</div>

                  <div>
                    Tiết kiệm:{" "}
                    <span className="inner-total-saving">
                      -{formatPrice(selectedSavings)}
                    </span>
                  </div>

                  <div>
                    Tổng cộng ({selectedItems.length} sản phẩm):{" "}
                    <span>{formatPrice(selectedTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="inner-buy-btn"
                  onClick={handleCheckout}
                  disabled={selectedItems.length === 0 || !hasInitialized}
                >
                  Mua Hàng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHỌN VOUCHER */}
      <div
        className="modal fade"
        id="voucherModal"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Chọn hoặc nhập mã voucher</h5>

              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body">
              <input
                type="text"
                className="form-control"
                placeholder="Nhập mã voucher"
              />
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Đóng
              </button>

              <button type="button" className="btn btn-primary">
                Áp dụng
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL XÁC NHẬN XÓA */}
      {isModalOpen && (
        <div className="custom-modal-overlay">
          <div className="custom-modal">
            <h3 className="custom-modal-title">
              {isDeleteAll ? "Xác nhận xóa tất cả" : "Xác nhận xóa"}
            </h3>

            <p className="custom-modal-text">
              {isDeleteAll
                ? "Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi giỏ hàng?"
                : "Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?"}
            </p>

            <div className="custom-modal-actions">
              <button
                type="button"
                onClick={handleCancelDelete}
                className="custom-modal-btn btn-cancel"
              >
                Hủy
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="custom-modal-btn btn-confirm"
              >
                Đồng ý xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
