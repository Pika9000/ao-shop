"use client";

import { useCallback, useEffect, useState } from "react";
import "./buy-now.css";

type CartItem = {
  id: string;
  variantId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  originalUnitPrice: number;
  originalLineTotal: number;
  discountAmount: number;
  discountPercent: number;
  isSale: boolean;
  stockQuantity: number;
  isOutOfStock: boolean;
  product: {
    id: string;
    name: string;
    imageUrl: string | null;
  };
  variant: {
    size: string | null;
    color: string | null;
  };
};

type CartData = {
  id: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  originalSubtotal: number;
  totalSavings: number;
};

type Address = {
  id: string;
  recipient: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  isDefault: boolean;
};

type Voucher = {
  id: string;
  code: string;
  discountType: "FIXED" | "PERCENTAGE";
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderValue: number;
  discountAmount: number;
  finalTotal: number;
  isEligible: boolean;
  reason: string | null;
};

type AppliedVoucher = {
  voucherId: string;
  code: string;
  discountAmount: number;
  finalTotal: number;
};

const formatCurrency = (amount: number) =>
  Number(amount || 0).toLocaleString("vi-VN") + "₫";

const formatAddress = (address: Address) =>
  [address.street, address.ward, address.district, address.province]
    .filter(Boolean)
    .join(", ");

export default function BuyNowPage() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loadingVouchers, setLoadingVouchers] = useState(false);
  const [voucherError, setVoucherError] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<AppliedVoucher | null>(
    null,
  );
  const [applyingCode, setApplyingCode] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "MOMO">("COD");

  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState("");

  // Phí vận chuyển hiện tại trong order.service.ts là 0.
  const shippingFee = 0;

  // Lấy giỏ hàng và địa chỉ thật từ API.
  const fetchCheckoutData = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const [cartResponse, addressResponse] = await Promise.all([
        fetch("/api/cart", {
          method: "GET",
          cache: "no-store",
        }),
        fetch("/api/addresses", {
          method: "GET",
          cache: "no-store",
        }),
      ]);

      const cartResult = await cartResponse.json();
      const addressResult = await addressResponse.json();

      if (!cartResponse.ok || !cartResult.success) {
        throw new Error(cartResult.message || "Không thể tải giỏ hàng.");
      }

      if (!addressResponse.ok || !addressResult.success) {
        throw new Error(
          addressResult.message || "Không thể tải địa chỉ nhận hàng.",
        );
      }

      const cartData: CartData = cartResult.data;
      const addressData: Address[] = addressResult.data;

      setCart(cartData);
      setAddresses(addressData);

      const defaultAddress = addressData.find((address) => address.isDefault);

      const initialAddress = defaultAddress ?? addressData[0];

      setSelectedAddressId(initialAddress?.id ?? "");
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi tải dữ liệu thanh toán.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCheckoutData();
  }, [fetchCheckoutData]);

  // Giá trị hàng hóa sau khi áp dụng ưu đãi sản phẩm.
  const orderTotal = Number(cart?.subtotal ?? 0);

  // Giảm giá sản phẩm.
  const productDiscount = Math.max(
    0,
    Number(cart?.originalSubtotal ?? 0) - orderTotal,
  );

  // Giảm giá voucher.
  const voucherDiscount = appliedVoucher?.discountAmount ?? 0;

  // Tổng thanh toán hiển thị.
  const totalPayment = Math.max(0, orderTotal + shippingFee - voucherDiscount);

  const selectedAddress = addresses.find(
    (address) => address.id === selectedAddressId,
  );

  // Lấy danh sách voucher.
  const fetchVouchers = async () => {
    if (!cart) return;

    try {
      setLoadingVouchers(true);
      setVoucherError("");

      const response = await fetch(
        `/api/vouchers/available?orderTotal=${orderTotal}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể lấy danh sách voucher.");
      }

      setVouchers(data.vouchers ?? []);
    } catch (error) {
      setVoucherError(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi tải voucher.",
      );
    } finally {
      setLoadingVouchers(false);
    }
  };

  // Áp dụng voucher.
  const handleApplyVoucher = async (code: string) => {
    try {
      setApplyingCode(code);
      setVoucherError("");

      const response = await fetch("/api/vouchers/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          orderTotal,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể áp dụng voucher.");
      }

      setAppliedVoucher({
        voucherId: data.voucherId,
        code: data.code,
        discountAmount: Number(data.discountAmount),
        finalTotal: Number(data.finalTotal),
      });

      if (typeof window !== "undefined") {
        const bootstrap = await import("bootstrap");

        const modalElement = document.getElementById("selectVoucherModal");

        if (modalElement) {
          const modalInstance = bootstrap.Modal.getInstance(modalElement);

          modalInstance?.hide();
        }
      }
    } catch (error) {
      setVoucherError(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi áp dụng voucher.",
      );
    } finally {
      setApplyingCode("");
    }
  };

  // Bỏ voucher.
  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherError("");
  };

  // Chọn địa chỉ nhận hàng.
  const handleSelectAddress = (addressId: string) => {
    setSelectedAddressId(addressId);

    const modalElement = document.getElementById("addressModal");

    if (modalElement) {
      Modal.getInstance(modalElement)?.hide();
    }
  };

  // Tạo đơn hàng.
  const handleCreateOrder = async () => {
    try {
      setOrderError("");
      setOrderSuccess("");

      if (!cart || cart.items.length === 0) {
        setOrderError("Giỏ hàng của bạn hiện đang trống.");
        return;
      }

      if (!selectedAddressId) {
        setOrderError("Vui lòng chọn địa chỉ nhận hàng.");
        return;
      }

      const outOfStockItem = cart.items.find(
        (item) => item.isOutOfStock || item.quantity > item.stockQuantity,
      );

      if (outOfStockItem) {
        setOrderError(
          `Sản phẩm "${outOfStockItem.product.name}" không đủ số lượng tồn kho.`,
        );
        return;
      }

      setSubmittingOrder(true);

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: cart.items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
          addressId: selectedAddressId,
          voucherCode: appliedVoucher?.code,
          paymentMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể tạo đơn hàng.");
      }

      setOrderSuccess(data.message || "Đặt hàng thành công!");

      // Tải lại giỏ hàng sau khi đặt hàng thành công.
      setAppliedVoucher(null);
      await fetchCheckoutData();
    } catch (error) {
      setOrderError(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi tạo đơn hàng.",
      );
    } finally {
      setSubmittingOrder(false);
    }
  };

  // Trạng thái tải dữ liệu.
  if (loading) {
    return (
      <div className="BuyNowPage">
        <div className="container-one">
          <div className="inner-wrap">
            <p>Đang tải thông tin thanh toán...</p>
          </div>
        </div>
      </div>
    );
  }

  // Lỗi khi tải dữ liệu.
  if (pageError) {
    return (
      <div className="BuyNowPage">
        <div className="container-one">
          <div className="inner-wrap">
            <p className="text-danger">{pageError}</p>

            <button
              type="button"
              className="btn btn-dark"
              onClick={fetchCheckoutData}
            >
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="BuyNowPage">
      {/* Tiêu đề */}
      <div className="section-one">
        <div className="container-one">
          <div className="inner-wrap">
            <h1>Thanh toán</h1>
          </div>
        </div>
      </div>

      {/* Địa chỉ nhận hàng */}
      <div className="section-two">
        <div className="container-two">
          <div className="inner-wrap">
            <div className="inner-address">
              <div className="inner-title">
                <i className="fi fi-rr-marker"></i>
                <h5>Địa Chỉ Nhận Hàng</h5>
              </div>

              {selectedAddress ? (
                <div className="inner-info">
                  <div className="inner-user">
                    {selectedAddress.recipient} ({selectedAddress.phone})
                  </div>

                  <div className="inner-detail">
                    {formatAddress(selectedAddress)}
                  </div>

                  {selectedAddress.isDefault && (
                    <span className="inner-default-tag">Mặc định</span>
                  )}

                  <button
                    type="button"
                    className="inner-change"
                    data-bs-toggle="modal"
                    data-bs-target="#addressModal"
                  >
                    Thay đổi
                  </button>
                </div>
              ) : (
                <div className="inner-info">
                  <p>Bạn chưa có địa chỉ nhận hàng.</p>
                  <a href="/tai-khoan/dia-chi">Thêm địa chỉ trong tài khoản</a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal chọn địa chỉ đã lưu */}
      <div
        className="modal fade"
        id="addressModal"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content inner-my-address-modal">
            <div className="modal-header">
              <h5 className="modal-title">Địa Chỉ Của Tôi</h5>

              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body">
              {addresses.length === 0 ? (
                <p>Bạn chưa có địa chỉ nào được lưu.</p>
              ) : (
                addresses.map((address) => (
                  <div className="inner-address-item" key={address.id}>
                    <label className="inner-item-left">
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === address.id}
                        onChange={() => handleSelectAddress(address.id)}
                      />

                      <div>
                        <div className="inner-item-header">
                          <span className="inner-item-name">
                            {address.recipient}
                          </span>

                          <span>|</span>

                          <span className="inner-item-phone">
                            {address.phone}
                          </span>
                        </div>

                        <div className="inner-item-street">
                          {address.street}
                        </div>

                        <div className="inner-item-city">
                          {[address.ward, address.district, address.province]
                            .filter(Boolean)
                            .join(", ")}
                        </div>

                        {address.isDefault && (
                          <span className="inner-default-tag">Mặc định</span>
                        )}
                      </div>
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách sản phẩm từ giỏ hàng */}
      <div className="section-three">
        <div className="container-three">
          <div className="inner-wrap">
            <div className="inner-product-header">
              <div className="inner-col-product">Sản phẩm</div>
              <div className="inner-col-variant"></div>
              <div className="inner-col-price">Đơn giá</div>
              <div className="inner-col-quantity">Số lượng</div>
              <div className="inner-col-total">Thành tiền</div>
            </div>

            <div className="inner-shop-badge">
              <i className="fi fi-rr-shop"></i>
              <span>Lumen</span>
            </div>

            {cart.items.map((item) => (
              <div className="inner-product-item" key={item.id}>
                <div className="inner-col-product">
                  <div className="inner-product-img">
                    {item.product.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                      />
                    ) : (
                      <div className="inner-no-product-image">Không có ảnh</div>
                    )}
                  </div>

                  <div className="inner-product-info">
                    <div className="inner-product-name">
                      {item.product.name}
                    </div>

                    <div className="inner-product-seller">
                      Được bán bởi LUMEN OFFICIAL STORE
                    </div>
                  </div>
                </div>

                <div className="inner-col-variant">
                  {[item.variant.color, item.variant.size]
                    .filter(Boolean)
                    .join(", ")}
                </div>

                <div className="inner-col-price">
                  <div className="inner-price-current">
                    {formatCurrency(item.unitPrice)}
                  </div>

                  {item.isSale && (
                    <div className="inner-price-original">
                      {formatCurrency(item.originalUnitPrice)}
                    </div>
                  )}
                </div>

                <div className="inner-col-quantity">{item.quantity}</div>

                <div className="inner-col-total">
                  {formatCurrency(item.lineTotal)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Thanh toán */}
      <div className="section-four">
        <div className="container-four">
          <div className="inner-wrap">
            {/* Phương thức thanh toán */}
            <div className="inner-payment-method">
              <div className="inner-method-title">Phương thức thanh toán</div>

              <div className="inner-method-right">
                <span className="inner-method-name">
                  {paymentMethod === "COD"
                    ? "Thanh toán khi nhận hàng"
                    : "Ví điện tử MoMo"}
                </span>

                <button
                  type="button"
                  className="inner-method-change"
                  data-bs-toggle="modal"
                  data-bs-target="#paymentMethodModal"
                >
                  THAY ĐỔI
                </button>
              </div>
            </div>

            {/* Voucher */}
            <div className="inner-voucher-section">
              <div className="inner-voucher-heading">
                <div className="inner-voucher-title">
                  <i className="fi fi-rr-ticket"></i>
                  <span>Voucher giảm giá</span>
                </div>

                <button
                  type="button"
                  className="inner-voucher-select"
                  data-bs-toggle="modal"
                  data-bs-target="#selectVoucherModal"
                  onClick={fetchVouchers}
                >
                  Chọn voucher
                  <i className="fi fi-rr-angle-right"></i>
                </button>
              </div>

              {appliedVoucher && (
                <div className="inner-voucher-applied">
                  <div className="inner-voucher-applied-info">
                    <i className="fi fi-rr-badge-percent"></i>

                    <div>
                      <strong>{appliedVoucher.code}</strong>
                      <span>
                        Giảm {formatCurrency(appliedVoucher.discountAmount)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="inner-voucher-remove"
                    onClick={handleRemoveVoucher}
                  >
                    Bỏ chọn
                  </button>
                </div>
              )}
            </div>

            {/* Tổng tiền */}
            <div className="inner-payment-summary">
              <div className="inner-summary-list">
                <div className="inner-summary-row">
                  <span className="inner-summary-label">Tổng tiền hàng</span>

                  <span className="inner-summary-value">
                    {formatCurrency(cart.originalSubtotal)}
                  </span>
                </div>

                <div className="inner-summary-row">
                  <span className="inner-summary-label">
                    Tổng tiền phí vận chuyển
                  </span>

                  <span className="inner-summary-value">
                    {formatCurrency(shippingFee)}
                  </span>
                </div>

                <div className="inner-summary-row">
                  <span className="inner-summary-label">Ưu đãi sản phẩm</span>

                  <span className="inner-summary-value is-discount">
                    -{formatCurrency(productDiscount)}
                  </span>
                </div>

                <div className="inner-summary-row">
                  <span className="inner-summary-label">
                    Tổng cộng Voucher giảm giá
                  </span>

                  <span className="inner-summary-value is-discount">
                    -{formatCurrency(voucherDiscount)}
                  </span>
                </div>

                <div className="inner-summary-row is-total">
                  <span className="inner-summary-label">Tổng thanh toán</span>

                  <span className="inner-total-amount">
                    {formatCurrency(totalPayment)}
                  </span>
                </div>
              </div>
            </div>

            {/* Thông báo */}
            {orderError && (
              <div className="alert alert-danger mt-3">{orderError}</div>
            )}

            {orderSuccess && (
              <div className="alert alert-success mt-3">{orderSuccess}</div>
            )}

            {/* Đặt hàng */}
            <div className="inner-payment-footer">
              <div className="inner-terms">
                Nhấn "Đặt hàng" đồng nghĩa với việc bạn đồng ý tuân theo{" "}
                <a href="#terms" className="inner-terms-link">
                  Điều khoản Lumen
                </a>
              </div>

              <button
                type="button"
                className="inner-order-btn"
                disabled={
                  submittingOrder ||
                  !selectedAddressId ||
                  cart.items.length === 0
                }
                onClick={handleCreateOrder}
              >
                {submittingOrder ? "Đang xử lý..." : "Đặt hàng"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal chọn voucher */}
      <div
        className="modal fade"
        id="selectVoucherModal"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content inner-voucher-modal">
            <div className="modal-header">
              <h5 className="modal-title">Chọn Voucher</h5>

              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body">
              <div className="inner-voucher-order-total">
                <span>Giá trị đơn hàng:</span>
                <strong>{formatCurrency(orderTotal)}</strong>
              </div>

              {voucherError && (
                <div className="inner-voucher-error">{voucherError}</div>
              )}

              {loadingVouchers ? (
                <div className="inner-voucher-loading">
                  <div className="spinner-border spinner-border-sm"></div>
                  <span>Đang tải voucher...</span>
                </div>
              ) : vouchers.length === 0 ? (
                <div className="inner-voucher-empty">
                  <i className="fi fi-rr-ticket"></i>
                  <p>Hiện chưa có voucher nào khả dụng.</p>
                </div>
              ) : (
                <div className="inner-voucher-list">
                  {vouchers.map((voucher) => (
                    <div
                      className={`inner-voucher-item ${
                        voucher.isEligible ? "" : "is-disabled"
                      }`}
                      key={voucher.id}
                    >
                      <div className="inner-voucher-icon">
                        <i className="fi fi-rr-ticket"></i>
                      </div>

                      <div className="inner-voucher-content">
                        <div className="inner-voucher-top">
                          <strong>{voucher.code}</strong>

                          <span className="inner-voucher-status">
                            {voucher.isEligible
                              ? "Có thể sử dụng"
                              : "Chưa đủ điều kiện"}
                          </span>
                        </div>

                        <div className="inner-voucher-discount">
                          {voucher.discountType === "PERCENTAGE"
                            ? `Giảm ${voucher.discountValue}%`
                            : `Giảm ${formatCurrency(voucher.discountValue)}`}
                        </div>

                        {voucher.maxDiscountAmount !== null &&
                          voucher.discountType === "PERCENTAGE" && (
                            <div className="inner-voucher-condition">
                              Giảm tối đa{" "}
                              {formatCurrency(voucher.maxDiscountAmount)}
                            </div>
                          )}

                        <div className="inner-voucher-condition">
                          Đơn tối thiểu {formatCurrency(voucher.minOrderValue)}
                        </div>

                        {voucher.reason && (
                          <div className="inner-voucher-reason">
                            {voucher.reason}
                          </div>
                        )}

                        {voucher.isEligible && (
                          <div className="inner-voucher-bottom">
                            <span>
                              Bạn tiết kiệm{" "}
                              <strong>
                                {formatCurrency(voucher.discountAmount)}
                              </strong>
                            </span>

                            <button
                              type="button"
                              className="inner-voucher-use"
                              disabled={applyingCode !== ""}
                              onClick={() => handleApplyVoucher(voucher.code)}
                            >
                              {applyingCode === voucher.code
                                ? "Đang áp dụng..."
                                : "Sử dụng"}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal phương thức thanh toán */}
      <div
        className="modal fade"
        id="paymentMethodModal"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content inner-payment-modal">
            <div className="modal-header">
              <h5 className="modal-title">Chọn Phương Thức Thanh Toán</h5>

              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body">
              <label className="inner-payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />

                <div className="inner-option-icon is-cod">
                  <i className="fi fi-rr-hand-holding-usd"></i>
                </div>

                <div className="inner-option-info">
                  <div className="inner-option-name">
                    Thanh toán khi nhận hàng (COD)
                  </div>

                  <div className="inner-option-desc">
                    Thanh toán bằng tiền mặt trực tiếp cho nhân viên giao hàng
                  </div>
                </div>
              </label>

              <label className="inner-payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "MOMO"}
                  onChange={() => setPaymentMethod("MOMO")}
                />

                <div className="inner-option-icon is-momo">MoMo</div>

                <div className="inner-option-info">
                  <div className="inner-option-name">Ví điện tử MoMo</div>

                  <div className="inner-option-desc">
                    Thanh toán qua ứng dụng MoMo
                  </div>
                </div>
              </label>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn inner-btn-confirm-payment"
                data-bs-dismiss="modal"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
