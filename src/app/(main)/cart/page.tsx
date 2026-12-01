'use client';

import Link from 'next/link';
import './cart.css';

export default function CartPage() {
  return (
    <div className="CartPage">
      <div className="section-one">
        <div className="container-one">
          <div className="inner-wrap">
            <Link href="/products" className="inner-return">
              <i className="fi fi-rr-arrow-left"></i>
              <span className="label">
                Tiếp tục mua sắm
              </span>
            </Link>
          </div>
        </div>
      </div>

      <div className="section-two">
        <div className="container-two">
          <div className="inner-wrap">
            <h1>
              Giỏ hàng
            </h1>
            <div className="inner-total-products">
              <div className="inner-total-1">
                Chọn sản phẩm trong giỏ hàng
              </div>
            </div>

            <div className="inner-products">
              
             <div className="inner-products-left">
               <div className="inner-check">
                <input type="checkbox" />
              </div>

              <div className="inner-image">
                <img src="images/san-pham-1.png" alt="Ảnh sản phẩm" />
              </div>

              <div className="inner-infor">
                <h6>
                  Áo khoác Denim nam wash bạc form rộng phong cách Streetwear
                </h6>
                <div className="inner-variants">
                  <div className="inner-color">
                    <span>Màu sắc:</span>
                    <select defaultValue="Black">
                      <option value="Black">Black</option>
                      <option value="White">White</option>
                    </select>
                  </div>
                  <div className="inner-size">
                    <span>Size:</span>
                    <select defaultValue="S">
                      <option value="S">S</option>
                      <option value="M">M</option>
                      <option value="L">L</option>
                    </select>
                  </div>
                </div>
              </div>
             </div>

              <div className="inner-products-right">
                <div className="inner-quantity">
                  <button type="button">−</button>
                  <span>1</span>
                  <button type="button">+</button>
                </div>

                <div className="inner-price">
                  235.000đ
                </div>

                <button type="button" className="inner-close">
                  ×
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bottom-total">
        <div className="inner-checkout">
          {/* Hàng trên: Voucher */}
          <div className="inner-voucher">
            <div className="inner-voucher-wrap">
              <div className="inner-voucher-label">
                <i className="fi fi-rr-ticket"></i>
                <span>Lumen Voucher</span>
              </div>
              <button type="button"
                className="inner-voucher-select"
                data-bs-toggle="modal"
                data-bs-target="#voucherModal"
              >
                Chọn hoặc nhập mã
              </button>
            </div>
          </div>

          {/* Hàng dưới: Chọn tất cả + Tổng sản phẩm + Nút mua */}
          <div className="inner-checkout-bottom">
            <div className="inner-select-all">
              <input type="checkbox" />
              <span>Chọn tất cả (1)</span>
              <button type="button" className="inner-delete">
                Xóa
              </button>
            </div>

            <div className="inner-checkout-right">
              <div className="inner-total-price">
                Tổng cộng (0 sản phẩm): <span>10.000.000đ</span>
              </div>
              <Link href="/buy-now">
                <button type="button" className="inner-buy-btn">
                Mua Hàng
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>


    <div className="modal fade" id="voucherModal" tabIndex={-1} aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              Chọn hoặc nhập mã voucher
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            <input type="text" className="form-control" placeholder="Nhập mã voucher"></input>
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
  </div>
  );
}