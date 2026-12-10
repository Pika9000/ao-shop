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

  const {
    cart,
    cartItems,
    cartCount,
    cartTotal,
    loadingCart,
    updateCartItem,
    removeCartItem,
  } = useCart();

  // Danh sách ID sản phẩm được chọn
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Đánh dấu đã khởi tạo lựa chọn lần đầu
  const [hasInitialized, setHasInitialized] = useState(false);

  // Modal xóa sản phẩm
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [isDeleteAll, setIsDeleteAll] = useState(false);

  const formatPrice = (price: number) => {
    return `${price.toLocaleString("vi-VN")}đ`;
  };

  // Khởi tạo: mặc định chọn tất cả sản phẩm
  // Những lần sau chỉ loại bỏ ID không còn trong giỏ
  useEffect(() => {
    const currentIds = cartItems.map((item) => item.id);

    if (!hasInitialized) {
      setSelectedIds(currentIds);
      setHasInitialized(true);
      return;
    }

    setSelectedIds((prev) => prev.filter((id) => currentIds.includes(id)));
  }, [cartItems, hasInitialized]);

  // Kiểm tra sản phẩm có được chọn không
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

  // Các sản phẩm được chọn
  const selectedItems = cartItems.filter((item) =>
    selectedIds.includes(item.id),
  );

  // Tổng số lượng sản phẩm được chọn
  const selectedCount = selectedItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  // Tổng tiền gốc của sản phẩm được chọn
  const selectedOriginalTotal = selectedItems.reduce(
    (total, item) => total + item.originalLineTotal,
    0,
  );

  // Tổng tiền tiết kiệm từ SALE
  const selectedSavings = selectedItems.reduce(
    (total, item) => total + item.discountAmount,
    0,
  );

  // Tổng tiền sản phẩm được chọn
  const selectedTotal = selectedItems.reduce(
    (total, item) => total + item.lineTotal,
    0,
  );

  // Giảm số lượng
  const handleDecrease = async (itemId: string, quantity: number) => {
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

  // Mở modal xác nhận xóa
  const handleRemoveClick = (itemId: string) => {
    setIsDeleteAll(false);
    setItemToDelete(itemId);
    setIsModalOpen(true);
  };

  // Xác nhận xóa sản phẩm
  const handleConfirmDelete = async () => {
    try {
      if (isDeleteAll) {
        // Xóa tất cả sản phẩm
        await Promise.all(cartItems.map((item) => removeCartItem(item.id)));

        setSelectedIds([]);
      } else if (itemToDelete) {
        // Xóa một sản phẩm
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

  // Xóa tất cả sản phẩm trong giỏ hàng
  const handleDeleteAll = async () => {
    if (cartItems.length === 0) return;

    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi giỏ hàng?",
    );

    if (!confirmed) return;

    try {
      // Xóa lần lượt tất cả sản phẩm
      await Promise.all(cartItems.map((item) => removeCartItem(item.id)));

      setSelectedIds([]);
    } catch (error) {
      console.error("Lỗi khi xóa tất cả sản phẩm:", error);
      alert("Không thể xóa tất cả sản phẩm. Vui lòng thử lại.");
    }
  };

  const handleDeleteAllClick = () => {
    if (cartItems.length === 0) return;

    setIsDeleteAll(true);
    setItemToDelete(null);
    setIsModalOpen(true);
  };

  // Đóng modal
  const handleCancelDelete = () => {
    setIsModalOpen(false);
    setItemToDelete(null);
    setIsDeleteAll(false);
  };

  // Chuyển sang trang thanh toán với danh sách đã chọn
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
          {/* Chọn tất cả và xóa tất cả */}
          <div className="cart-select-all">
            <label>
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={handleSelectAll}
              />
              <span>Chọn tất cả sản phẩm</span>
            </label>

            <button
              type="button"
              className="cart-delete-all-btn"
              onClick={handleDeleteAllClick}
              disabled={cartItems.length === 0}
            >
              <i className="fi fi-rr-trash"></i>
              Xóa tất cả
            </button>
          </div>

          {/* Danh sách sản phẩm */}
          <div className="cart-list">
            {cartItems.map((item) => (
              <div className="item-cart" key={item.id}>
                <div className="cart-select-checkbox">
                  <input
                    type="checkbox"
                    checked={isSelected(item.id)}
                    onChange={() => handleSelectItem(item.id)}
                    aria-label={`Chọn ${item.product.name}`}
                  />
                </div>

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
                    onClick={() => handleRemoveClick(item.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Tổng tiền sản phẩm được chọn */}
          <div className="cart-summary">
            <div className="cart-summary-row">
              <span>Sản phẩm đã chọn</span>
              <strong>{selectedCount} sản phẩm</strong>
            </div>

            <div className="cart-summary-row">
              <span>Tổng tiền gốc</span>
              <strong>{formatPrice(selectedOriginalTotal)}</strong>
            </div>

            <div className="cart-summary-row">
              <span>Tiết kiệm từ SALE</span>
              <strong className="cart-sale-saving">
                -{formatPrice(selectedSavings)}
              </strong>
            </div>

            <div className="cart-summary-row">
              <span>Tạm tính</span>
              <strong>{formatPrice(selectedTotal)}</strong>
            </div>

            <p className="cart-summary-note">
              Phí vận chuyển và khuyến mãi sẽ được tính ở bước thanh toán.
            </p>

            <button
              type="button"
              className="cart-checkout-btn"
              onClick={handleCheckout}
              disabled={selectedItems.length === 0 || !hasInitialized}
            >
              Tiến hành đặt hàng ({selectedItems.length})
            </button>
          </div>
        </>
      )}

      {/* Modal xác nhận xóa */}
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
    </main>
  );
}
