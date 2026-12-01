'use client';

import './buy-now.css';

export default function BuyNowPage() {
    return (
        <div className="BuyNowPage">
            {/* Phần tiêu đề thanh toán */}
            <div className="section-one">
                <div className="container-one">
                    <div className="inner-wrap">
                        <h1>Thanh toán</h1>
                    </div>
                </div>
            </div>

            {/* Phần địa chỉ nhận hàng */}
            <div className="section-two">
                <div className="container-two">
                    <div className="inner-wrap">
                        <div className="inner-address">
                            <div className="inner-title">
                                <i className="fi fi-rr-marker"></i>
                                <h5>Địa Chỉ Nhận Hàng</h5>
                            </div>
                            <div className="inner-info">
                                <div className="inner-user">
                                    Nguyễn Minh Tuấn (+84) 908 412 735
                                </div>
                                <div className="inner-detail">
                                    Số 142, Đường Lê Lợi, Phường Bến Thành, Quận 1, Thành phố Hồ Chí Minh
                                </div>
                                <button
                                    type="button"
                                    className="inner-change"
                                    data-bs-toggle="modal"
                                    data-bs-target="#voucherModal"
                                >
                                    Thay đổi
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal 1: Địa chỉ của tôi */}
            <div className="modal fade" id="voucherModal" tabIndex={-1} aria-hidden="true">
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
                            <div className="inner-address-item">
                                <label className="inner-item-left">
                                    <input type="radio" name="address" defaultChecked />
                                    <div>
                                        <div className="inner-item-header">
                                            <span className="inner-item-name">Nguyễn Minh Tuấn</span>
                                            <span>|</span>
                                            <span className="inner-item-phone">(+84) 908 412 735</span>
                                        </div>
                                        <div className="inner-item-street">
                                            Số 142, Đường Lê Lợi
                                        </div>
                                        <div className="inner-item-city">
                                            Phường Bến Thành, Quận 1, Thành phố Hồ Chí Minh
                                        </div>
                                        <span className="inner-default-tag">Mặc định</span>
                                    </div>
                                </label>
                                <button
                                    type="button"
                                    className="inner-update-btn"
                                    data-bs-toggle="modal"
                                    data-bs-target="#newAddressModal"
                                >
                                    Cập nhật
                                </button>
                            </div>

                            <div className="inner-address-item">
                                <label className="inner-item-left">
                                    <input type="radio" name="address" />
                                    <div>
                                        <div className="inner-item-header">
                                            <span className="inner-item-name">Trần Thảo Vy</span>
                                            <span>|</span>
                                            <span className="inner-item-phone">(+84) 913 789 204</span>
                                        </div>
                                        <div className="inner-item-street">
                                            Tầng 5, Tòa nhà Sunrise, Số 285 Đường Cách Mạng Tháng Tám
                                        </div>
                                        <div className="inner-item-city">
                                            Phường 12, Quận 10, Thành phố Hồ Chí Minh
                                        </div>
                                    </div>
                                </label>
                                <button
                                    type="button"
                                    className="inner-update-btn"
                                    data-bs-toggle="modal"
                                    data-bs-target="#newAddressModal"
                                >
                                    Cập nhật
                                </button>
                            </div>

                            <div className="inner-address-item">
                                <label className="inner-item-left">
                                    <input type="radio" name="address" />
                                    <div>
                                        <div className="inner-item-header">
                                            <span className="inner-item-name">Lê Hoàng Nam</span>
                                            <span>|</span>
                                            <span className="inner-item-phone">(+84) 987 654 321</span>
                                        </div>
                                        <div className="inner-item-street">
                                            Số 45, Ngõ 120 Đường Cầu Giấy
                                        </div>
                                        <div className="inner-item-city">
                                            Phường Quan Hoa, Quận Cầu Giấy, Thành phố Hà Nội
                                        </div>
                                    </div>
                                </label>
                                <button
                                    type="button"
                                    className="inner-update-btn"
                                    data-bs-toggle="modal"
                                    data-bs-target="#newAddressModal"
                                >
                                    Cập nhật
                                </button>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn inner-add-address-btn"
                                data-bs-toggle="modal"
                                data-bs-target="#newAddressModal"
                            >
                                <i className="fi fi-rr-plus"></i>
                                <span>Thêm Địa Chỉ Mới</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal 2: Địa chỉ mới */}
            <div className="modal fade" id="newAddressModal" tabIndex={-1} aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content inner-new-address-modal">
                        <div className="modal-header">
                            <h5 className="modal-title">Địa chỉ mới</h5>
                        </div>

                        <div className="modal-body">
                            <div className="inner-row-inputs">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Họ và tên"
                                />
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Số điện thoại"
                                />
                            </div>

                            <div className="inner-field">
                                <select className="form-select" defaultValue="">
                                    <option value="" disabled>
                                        Tỉnh/Thành Phố, Quận/Huyện
                                    </option>
                                    <option value="hcm">Thành phố Hồ Chí Minh</option>
                                    <option value="hn">Thành phố Hà Nội</option>
                                    <option value="dn">Thành phố Đà Nẵng</option>
                                </select>
                            </div>

                            <div className="inner-field">
                                <textarea
                                    className="form-control"
                                    rows={2}
                                    placeholder="Địa chỉ cụ thể"
                                ></textarea>
                            </div>

                            <div className="inner-address-type">
                                <div className="inner-type-label">
                                    Loại địa chỉ:
                                </div>
                                <div className="inner-type-options">
                                    <button type="button" className="inner-type-btn active">
                                        Nhà Riêng
                                    </button>
                                    <button type="button" className="inner-type-btn">
                                        Văn Phòng
                                    </button>
                                </div>
                            </div>

                            <label className="inner-check-label">
                                <input type="checkbox" />
                                <span>Đặt làm địa chỉ mặc định</span>
                            </label>
                        </div>

                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn inner-btn-back"
                                data-bs-toggle="modal"
                                data-bs-target="#voucherModal"
                            >
                                Trở Lại
                            </button>
                            <button
                                type="button"
                                className="btn inner-btn-submit"
                                data-bs-dismiss="modal"
                            >
                                Hoàn thành
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 3: Danh sách sản phẩm thanh toán */}
            <div className="section-three">
                <div className="container-three">
                    <div className="inner-wrap">
                        {/* Hàng tiêu đề các cột */}
                        <div className="inner-product-header">
                            <div className="inner-col-product">Sản phẩm</div>
                            <div className="inner-col-variant"></div>
                            <div className="inner-col-price">Đơn giá</div>
                            <div className="inner-col-quantity">Số lượng</div>
                            <div className="inner-col-total">Thành tiền</div>
                        </div>

                        {/* Nhãn đơn vị xử lý */}
                        <div className="inner-shop-badge">
                            <i className="fi fi-rr-shop"></i>
                            <span>Lumen Xử Lý</span>
                        </div>

                        {/* Thời gian nhận hàng dự kiến */}
                        <div className="inner-order-delivery">
                            <i className="fi fi-rr-box-open"></i>
                            <span className="inner-delivery-label">Đơn hàng</span>
                            <span className="inner-delivery-date">2 Thg 12 - 3 Thg 12</span>
                        </div>

                        {/* Dòng thông tin sản phẩm */}
                        <div className="inner-product-item">
                            <div className="inner-col-product">
                                <div className="inner-product-img">
                                    <img
                                        src="/images/san-pham-1.png"
                                        alt="Áo Polo Nam Phối Cổ Lumen"
                                    />
                                </div>
                                <div className="inner-product-info">
                                    <div className="inner-product-name">
                                        Áo Polo Nam Phối Cổ Lumen Classic
                                    </div>
                                    <div className="inner-product-seller">
                                        Được bán bởi LUMEN OFFICIAL STORE
                                    </div>
                                </div>
                            </div>

                            <div className="inner-col-variant">
                                Loại: Đen, L
                            </div>

                            <div className="inner-col-price">
                                <div className="inner-price-current">
                                    <span>350.000₫</span>
                                    {/* <i className="fi fi-rr-ticket"></i> */}
                                </div>
                                <div className="inner-price-original">
                                    450.000₫
                                </div>
                            </div>

                            <div className="inner-col-quantity">
                                1
                            </div>

                            <div className="inner-col-total">
                                350.000₫
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 4: Phương thức thanh toán & Tổng thanh toán */}
            <div className="section-four">
                <div className="container-four">
                    <div className="inner-wrap">
                        {/* Hàng 1: Phương thức thanh toán */}
                        <div className="inner-payment-method">
                            <div className="inner-method-title">
                                Phương thức thanh toán
                            </div>
                            <div className="inner-method-right">
                                <span className="inner-method-name">
                                    Thanh toán khi nhận hàng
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

                        {/* Hàng 2: Chi tiết tổng tiền */}
                        <div className="inner-payment-summary">
                            <div className="inner-summary-list">
                                <div className="inner-summary-row">
                                    <span className="inner-summary-label">Tổng tiền hàng</span>
                                    <span className="inner-summary-value">450.000₫</span>
                                </div>
                                <div className="inner-summary-row">
                                    <span className="inner-summary-label">Tổng tiền phí vận chuyển</span>
                                    <span className="inner-summary-value">22.800₫</span>
                                </div>
                                <div className="inner-summary-row">
                                    <span className="inner-summary-label">Ưu đãi sản phẩm</span>
                                    <span className="inner-summary-value is-discount">-100.000₫</span>
                                </div>
                                <div className="inner-summary-row">
                                    <span className="inner-summary-label">Tổng cộng Voucher giảm giá</span>
                                    <span className="inner-summary-value is-discount">-30.000₫</span>
                                </div>
                                <div className="inner-summary-row is-total">
                                    <span className="inner-summary-label">Tổng thanh toán</span>
                                    <span className="inner-total-amount">342.800₫</span>
                                </div>
                            </div>
                        </div>

                        {/* Hàng 3: Điều khoản & Nút đặt hàng */}
                        <div className="inner-payment-footer">
                            <div className="inner-terms">
                                Nhấn "Đặt hàng" đồng nghĩa với việc bạn đồng ý tuân theo{' '}
                                <a href="#terms" className="inner-terms-link">
                                    Điều khoản Lumen
                                </a>
                            </div>
                            <button type="button" className="inner-order-btn">
                                Đặt hàng
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal 3: Chọn phương thức thanh toán */}
            <div className="modal fade" id="paymentMethodModal" tabIndex={-1} aria-hidden="true">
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
                                <input type="radio" name="paymentMethod" defaultChecked />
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
                                <input type="radio" name="paymentMethod" />
                                <div className="inner-option-icon is-momo">
                                    MoMo
                                </div>
                                <div className="inner-option-info">
                                    <div className="inner-option-name">
                                        Ví điện tử MoMo
                                    </div>
                                    <div className="inner-option-desc">
                                        Quét mã QR hoặc thanh toán nhanh qua ứng dụng MoMo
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