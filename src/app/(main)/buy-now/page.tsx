"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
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

type AddressFormData = {
  recipient: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  isDefault: boolean;
};

const initialAddressForm: AddressFormData = {
  recipient: "",
  phone: "",
  province: "",
  district: "",
  ward: "",
  street: "",
  isDefault: false,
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

type ProductVariantResponse = {
  id: string;
  size: string;
  color: string;
  stockQuantity: number;
  price: number | string | null;
};

type ProductResponse = {
  id: string;
  name: string;
  price: number | string;
  imageUrl: string | null;
  salePercent: number | string | null;
  saleStartAt: string | null;
  saleEndAt: string | null;
  variants: ProductVariantResponse[];
};

const formatCurrency = (amount: number) =>
  Number(amount || 0).toLocaleString("vi-VN") + "₫";

const formatAddress = (address: Address) =>
  [address.street, address.ward, address.district, address.province]
    .filter(Boolean)
    .join(", ");

function BuyNowContent() {
  const searchParams = useSearchParams();

  // Kiểm tra nguồn thanh toán.
  const isDirectCheckout = searchParams.get("mode") === "direct";

  // Thông tin sản phẩm khi mua ngay.
  const productId = searchParams.get("productId") ?? "";
  const variantId = searchParams.get("variantId") ?? "";
  const directQuantity = Number(searchParams.get("quantity") ?? "1");

  // Dữ liệu thanh toán.
  const [cart, setCart] = useState<CartData | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  // Trạng thái tải trang.
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  // Quản lý form địa chỉ.
  const [addressForm, setAddressForm] =
    useState<AddressFormData>(initialAddressForm);

  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState("");

  // Voucher.
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loadingVouchers, setLoadingVouchers] = useState(false);
  const [voucherError, setVoucherError] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<AppliedVoucher | null>(
    null,
  );
  const [applyingCode, setApplyingCode] = useState("");

  // Phương thức thanh toán.
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "MOMO">("COD");

  // Trạng thái đặt hàng.
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState("");

  // Phí vận chuyển hiện tại.
  const shippingFee = 0;

  // =====================================================
  // 1. LẤY DANH SÁCH ĐỊA CHỈ
  // =====================================================

  const fetchMyAddresses = async (): Promise<Address[]> => {
    const response = await fetch("/api/addresses", {
      method: "GET",
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Không thể tải danh sách địa chỉ.");
    }

    const addressData: Address[] = result.data ?? [];

    setAddresses(addressData);

    return addressData;
  };

  // =====================================================
  // 2. LẤY DỮ LIỆU THANH TOÁN
  // =====================================================

  const fetchCheckoutData = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const checkoutUrl = isDirectCheckout
        ? `/api/products/${encodeURIComponent(productId)}`
        : "/api/cart";

      const [checkoutResponse, addressResponse] = await Promise.all([
        fetch(checkoutUrl, {
          method: "GET",
          cache: "no-store",
        }),
        fetch("/api/addresses", {
          method: "GET",
          cache: "no-store",
        }),
      ]);

      const checkoutResult = await checkoutResponse.json();
      const addressResult = await addressResponse.json();

      if (!checkoutResponse.ok || !checkoutResult.success) {
        throw new Error(
          checkoutResult.message || "Không thể tải thông tin thanh toán.",
        );
      }

      if (!addressResponse.ok || !addressResult.success) {
        throw new Error(
          addressResult.message || "Không thể tải địa chỉ nhận hàng.",
        );
      }

      // Lưu danh sách địa chỉ.
      const addressData: Address[] = addressResult.data ?? [];

      setAddresses(addressData);

      const defaultAddress = addressData.find((address) => address.isDefault);

      const initialAddress = defaultAddress ?? addressData[0];

      setSelectedAddressId(initialAddress?.id ?? "");

      // =================================================
      // TRƯỜNG HỢP 1: MUA NGAY
      // =================================================

      if (isDirectCheckout) {
        if (!productId || !variantId) {
          throw new Error("Thông tin sản phẩm mua ngay không hợp lệ.");
        }

        if (
          !Number.isInteger(directQuantity) ||
          directQuantity < 1 ||
          directQuantity > 100
        ) {
          throw new Error("Số lượng sản phẩm không hợp lệ.");
        }

        const product: ProductResponse = checkoutResult.data;

        if (!product || !Array.isArray(product.variants)) {
          throw new Error("Dữ liệu sản phẩm không hợp lệ.");
        }

        const selectedVariant = product.variants.find(
          (variant) => variant.id === variantId,
        );

        if (!selectedVariant) {
          throw new Error("Không tìm thấy biến thể sản phẩm đã chọn.");
        }

        const stockQuantity = Number(selectedVariant.stockQuantity);

        if (!Number.isFinite(stockQuantity) || stockQuantity < 0) {
          throw new Error("Thông tin tồn kho sản phẩm không hợp lệ.");
        }

        const originalPrice = Number(selectedVariant.price ?? product.price);

        if (!Number.isFinite(originalPrice) || originalPrice < 0) {
          throw new Error("Giá sản phẩm không hợp lệ.");
        }

        // Kiểm tra thời gian khuyến mãi.
        const salePercent = Number(product.salePercent ?? 0);
        const now = new Date();

        const saleStart = product.saleStartAt
          ? new Date(product.saleStartAt)
          : null;

        const saleEnd = product.saleEndAt ? new Date(product.saleEndAt) : null;

        const isSale =
          salePercent > 0 &&
          salePercent <= 100 &&
          (!saleStart || now >= saleStart) &&
          (!saleEnd || now <= saleEnd);

        const currentPrice = isSale
          ? Math.round(originalPrice * (1 - salePercent / 100))
          : originalPrice;

        const lineTotal = currentPrice * directQuantity;
        const originalLineTotal = originalPrice * directQuantity;
        const discountAmount = originalLineTotal - lineTotal;

        // Tạo sản phẩm thanh toán tạm thời.
        // Không thêm sản phẩm vào giỏ hàng.
        const directItem: CartItem = {
          id: `direct-${selectedVariant.id}`,
          variantId: selectedVariant.id,
          quantity: directQuantity,

          unitPrice: currentPrice,
          lineTotal,

          originalUnitPrice: originalPrice,
          originalLineTotal,

          discountAmount,
          discountPercent: isSale ? salePercent : 0,
          isSale,

          stockQuantity,
          isOutOfStock: stockQuantity < directQuantity,

          product: {
            id: product.id,
            name: product.name,
            imageUrl: product.imageUrl,
          },

          variant: {
            size: selectedVariant.size ?? null,
            color: selectedVariant.color ?? null,
          },
        };

        const directCart: CartData = {
          id: "direct-checkout",
          items: [directItem],
          totalItems: directQuantity,
          subtotal: lineTotal,
          originalSubtotal: originalLineTotal,
          totalSavings: discountAmount,
        };

        setCart(directCart);
        return;
      }

      // =================================================
      // TRƯỜNG HỢP 2: THANH TOÁN TỪ GIỎ HÀNG
      // =================================================

      const cartData: CartData = checkoutResult.data;

      if (!cartData || !Array.isArray(cartData.items)) {
        throw new Error("Dữ liệu giỏ hàng không hợp lệ.");
      }

      const selectedIdsParam = searchParams.get("items");

      let selectedItems = cartData.items;

      if (selectedIdsParam !== null) {
        const selectedIds = selectedIdsParam.split(",").filter(Boolean);

        selectedItems = cartData.items.filter((item) =>
          selectedIds.includes(item.id),
        );
      }

      const selectedSubtotal = selectedItems.reduce(
        (total, item) => total + Number(item.lineTotal),
        0,
      );

      const selectedOriginalSubtotal = selectedItems.reduce(
        (total, item) => total + Number(item.originalLineTotal),
        0,
      );

      const selectedTotalItems = selectedItems.reduce(
        (total, item) => total + item.quantity,
        0,
      );

      const filteredCart: CartData = {
        ...cartData,
        items: selectedItems,
        totalItems: selectedTotalItems,
        subtotal: selectedSubtotal,
        originalSubtotal: selectedOriginalSubtotal,
        totalSavings: selectedOriginalSubtotal - selectedSubtotal,
      };

      setCart(filteredCart);
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi tải dữ liệu thanh toán.",
      );
    } finally {
      setLoading(false);
    }
  }, [isDirectCheckout, productId, variantId, directQuantity, searchParams]);

  useEffect(() => {
    fetchCheckoutData();
  }, [fetchCheckoutData]);

  // =====================================================
  // 3. TÍNH TOÁN TỔNG TIỀN
  // =====================================================

  const orderTotal = Number(cart?.subtotal ?? 0);

  const productDiscount = Math.max(
    0,
    Number(cart?.originalSubtotal ?? 0) - orderTotal,
  );

  const voucherDiscount = appliedVoucher?.discountAmount ?? 0;

  const totalPayment = Math.max(0, orderTotal + shippingFee - voucherDiscount);

  const selectedAddress = addresses.find(
    (address) => address.id === selectedAddressId,
  );

  // =====================================================
  // 4. MỞ MODAL ĐỊA CHỈ
  // =====================================================

  const openAddressFormModal = async () => {
    const bootstrap = await import("bootstrap");

    const formModal = document.getElementById("newAddressModal");

    if (formModal) {
      bootstrap.Modal.getOrCreateInstance(formModal).show();
    }
  };

  // =====================================================
  // 5. THÊM ĐỊA CHỈ MỚI
  // =====================================================

  const handleOpenAddAddress = async () => {
    setEditingAddressId(null);
    setAddressForm(initialAddressForm);
    setAddressError("");

    await openAddressFormModal();
  };

  // =====================================================
  // 6. CẬP NHẬT ĐỊA CHỈ
  // =====================================================

  const handleEditAddress = async (address: Address) => {
    setEditingAddressId(address.id);

    setAddressForm({
      recipient: address.recipient,
      phone: address.phone,
      province: address.province,
      district: address.district,
      ward: address.ward,
      street: address.street,
      isDefault: address.isDefault,
    });

    setAddressError("");

    const bootstrap = await import("bootstrap");

    const addressModal = document.getElementById("addressModal");

    const formModal = document.getElementById("newAddressModal");

    // Đóng modal danh sách địa chỉ trước.
    if (addressModal && formModal) {
      const modalInstance = bootstrap.Modal.getInstance(addressModal);

      if (modalInstance) {
        const handleHidden = () => {
          bootstrap.Modal.getOrCreateInstance(formModal).show();
        };

        addressModal.addEventListener("hidden.bs.modal", handleHidden, {
          once: true,
        });

        modalInstance.hide();
      } else {
        bootstrap.Modal.getOrCreateInstance(formModal).show();
      }
    } else {
      await openAddressFormModal();
    }
  };

  // =====================================================
  // 7. LƯU ĐỊA CHỈ
  // =====================================================

  const handleSaveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSavingAddress) return;

    try {
      setAddressError("");
      setIsSavingAddress(true);

      const isEditing = Boolean(editingAddressId);

      const url = isEditing
        ? `/api/addresses/${editingAddressId}`
        : "/api/addresses";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(addressForm),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể lưu địa chỉ.");
      }

      // Lấy lại danh sách địa chỉ sau khi lưu.
      const updatedAddresses = await fetchMyAddresses();

      // Chọn địa chỉ vừa thêm hoặc cập nhật.
      const savedAddressId: string | undefined = result.data?.id;

      if (savedAddressId) {
        const savedAddress = updatedAddresses.find(
          (address) => address.id === savedAddressId,
        );

        if (savedAddress) {
          setSelectedAddressId(savedAddress.id);
        }
      }

      // Nếu địa chỉ vừa lưu là mặc định,
      // ưu tiên chọn địa chỉ mặc định.
      const defaultAddress = updatedAddresses.find(
        (address) => address.isDefault,
      );

      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      }

      // Đóng modal form.
      const bootstrap = await import("bootstrap");

      const formModal = document.getElementById("newAddressModal");

      if (formModal) {
        bootstrap.Modal.getInstance(formModal)?.hide();
      }

      // Reset form.
      setAddressForm(initialAddressForm);
      setEditingAddressId(null);
      setAddressError("");
    } catch (error) {
      setAddressError(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi lưu địa chỉ.",
      );
    } finally {
      setIsSavingAddress(false);
    }
  };

  // =====================================================
  // 8. CHỌN ĐỊA CHỈ NHẬN HÀNG
  // =====================================================

  const handleSelectAddress = async (addressId: string) => {
    setSelectedAddressId(addressId);

    const modalElement = document.getElementById("addressModal");

    if (modalElement) {
      const bootstrap = await import("bootstrap");

      bootstrap.Modal.getInstance(modalElement)?.hide();
    }
  };

  // =====================================================
  // 9. LẤY DANH SÁCH VOUCHER
  // =====================================================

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

  // =====================================================
  // 10. ÁP DỤNG VOUCHER
  // =====================================================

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

      const bootstrap = await import("bootstrap");

      const modalElement = document.getElementById("selectVoucherModal");

      if (modalElement) {
        bootstrap.Modal.getInstance(modalElement)?.hide();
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

  // =====================================================
  // 11. BỎ VOUCHER
  // =====================================================

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherError("");
  };

  // =====================================================
  // 12. TẠO ĐƠN HÀNG
  // =====================================================

  const handleCreateOrder = async () => {
    if (submittingOrder || orderSuccess) return;

    try {
      setOrderError("");

      if (!cart || cart.items.length === 0) {
        setOrderError("Không có sản phẩm để thanh toán.");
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
          source: isDirectCheckout ? "BUY_NOW" : "CART",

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

      setAppliedVoucher(null);

      // Chỉ tải lại dữ liệu nếu thanh toán từ giỏ hàng.
      if (!isDirectCheckout) {
        await fetchCheckoutData();
      }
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

  // =====================================================
  // 13. TRẠNG THÁI TẢI DỮ LIỆU
  // =====================================================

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

  if (!cart) {
    return (
      <div className="BuyNowPage">
        <div className="container-one">
          <div className="inner-wrap">
            <p>Không có dữ liệu thanh toán.</p>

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

  // =====================================================
  // 14. GIAO DIỆN THANH TOÁN
  // =====================================================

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

                  <button
                    type="button"
                    className="inner-change"
                    onClick={handleOpenAddAddress}
                  >
                    + Thêm địa chỉ mới
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal danh sách địa chỉ */}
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

                    <button
                      type="button"
                      className="inner-update-btn"
                      onClick={() => handleEditAddress(address)}
                    >
                      Cập nhật
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn inner-add-address-btn"
                onClick={handleOpenAddAddress}
              >
                <i className="fi fi-rr-plus"></i>
                <span>Thêm Địa Chỉ Mới</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal thêm / cập nhật địa chỉ */}
      <div
        className="modal fade"
        id="newAddressModal"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content inner-my-address-modal">
            <form onSubmit={handleSaveAddress}>
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingAddressId ? "Cập Nhật Địa Chỉ" : "Thêm Địa Chỉ Mới"}
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="modal"
                  aria-label="Close"
                ></button>
              </div>

              <div className="modal-body">
                {addressError && (
                  <div className="alert alert-danger">{addressError}</div>
                )}

                <div className="mb-3">
                  <label className="form-label">Họ và tên người nhận</label>

                  <input
                    type="text"
                    className="form-control"
                    value={addressForm.recipient}
                    onChange={(event) =>
                      setAddressForm((previous) => ({
                        ...previous,
                        recipient: event.target.value,
                      }))
                    }
                    placeholder="Nhập họ và tên"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Số điện thoại</label>

                  <input
                    type="tel"
                    className="form-control"
                    value={addressForm.phone}
                    onChange={(event) =>
                      setAddressForm((previous) => ({
                        ...previous,
                        phone: event.target.value,
                      }))
                    }
                    placeholder="Nhập số điện thoại"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Tỉnh / Thành phố</label>

                  <input
                    type="text"
                    className="form-control"
                    value={addressForm.province}
                    onChange={(event) =>
                      setAddressForm((previous) => ({
                        ...previous,
                        province: event.target.value,
                      }))
                    }
                    placeholder="Nhập tỉnh / thành phố"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Quận / Huyện</label>

                  <input
                    type="text"
                    className="form-control"
                    value={addressForm.district}
                    onChange={(event) =>
                      setAddressForm((previous) => ({
                        ...previous,
                        district: event.target.value,
                      }))
                    }
                    placeholder="Nhập quận / huyện"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Phường / Xã</label>

                  <input
                    type="text"
                    className="form-control"
                    value={addressForm.ward}
                    onChange={(event) =>
                      setAddressForm((previous) => ({
                        ...previous,
                        ward: event.target.value,
                      }))
                    }
                    placeholder="Nhập phường / xã"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Địa chỉ cụ thể</label>

                  <input
                    type="text"
                    className="form-control"
                    value={addressForm.street}
                    onChange={(event) =>
                      setAddressForm((previous) => ({
                        ...previous,
                        street: event.target.value,
                      }))
                    }
                    placeholder="Số nhà, tên đường..."
                    required
                  />
                </div>

                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="isDefaultAddress"
                    checked={addressForm.isDefault}
                    onChange={(event) =>
                      setAddressForm((previous) => ({
                        ...previous,
                        isDefault: event.target.checked,
                      }))
                    }
                  />

                  <label
                    className="form-check-label"
                    htmlFor="isDefaultAddress"
                  >
                    Đặt làm địa chỉ mặc định
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  data-bs-dismiss="modal"
                  disabled={isSavingAddress}
                >
                  Trở Lại
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSavingAddress}
                >
                  {isSavingAddress ? "Đang lưu..." : "Hoàn thành"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Danh sách sản phẩm */}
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
                  cart.items.length === 0 ||
                  !!orderSuccess
                }
                onClick={handleCreateOrder}
              >
                {submittingOrder
                  ? "Đang xử lý..."
                  : orderSuccess
                    ? "Đã đặt hàng"
                    : "Đặt hàng"}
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

export default function BuyNowPage() {
  return (
    <Suspense
      fallback={<div className="container py-5 text-center">Đang tải...</div>}
    >
      <BuyNowContent />
    </Suspense>
  );
}
