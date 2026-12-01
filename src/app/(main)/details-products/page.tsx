'use client';

import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard, Pagination, Navigation } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import './details-products.css';

const PRODUCT_IMAGES = [
  '/images/san-pham-1.png',
  '/images/san-pham-2.png',
  '/images/san-pham-3.png',
  '/images/san-pham-4.png',
];

export default function ProductsPage() {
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
                  {PRODUCT_IMAGES.map((src, index) => (
                    <SwiperSlide key={index}>
                      <img src={src} alt={`Ảnh sản phẩm ${index + 1}`} />
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            </div>

            <div className="inner-right">
              <div className="inner-title">
                <h5 className="title">
                  Áo khoác Denim nam wash bạc form rộng phong cách Streetwear
                </h5>
              </div>
              <div className="inner-desc">
                <div className="inner-desc-left">
                  <div className="inner-material">
                    <div className="material">CHẤT LIỆU</div>
                    <div className="desc-material">Kaki</div>
                  </div>
                  <div className="inner-form">
                    <div className="form">FORM</div>
                    <div className="desc-form">Đầm form chữ A</div>
                  </div>
                </div>
                <div className="inner-desc-right">
                  <div className="inner-ingredient">
                    <div className="ingredient">THÀNH PHẦN</div>
                    <div className="desc-ingredient">Cotton, Polyester</div>
                  </div>
                  <div className="inner-detail">
                    <div className="detail">CHI TIẾT THIẾT KẾ</div>
                    <div className="desc-detail">
                      Cổ vuông tôn dáng cùng đường cắt rã xòe nhẹ
                    </div>
                  </div>
                </div>
              </div>
              <div className="inner-price">
                <div className="price">399.999đ</div>
              </div>
              <div className="inner-color">
                <span>Màu sắc:</span>
                <select defaultValue="Black">
                  <option value="Black">Black</option>
                  <option value="White">White</option>
                </select> 
              </div>
              <div className="inner-size">
                <div className="size">Size:</div>
                <ul>
                  <li>S</li>
                  <li>M</li>
                  <li>L</li>
                  <li>XL</li>
                </ul>
              </div>
              <div className="inner-stock">Tồn kho:</div>
              <div className="inner-quantity">
                <div className="quantity">Số lượng</div>
                <div className="increase-decrease">
                  <button className="increase">-</button>
                  <div className="numbers">10</div>
                  <button className="decrease">+</button>
                </div>
              </div>
              <div className="inner-button">
                <button className="btn-add">Thêm vào giỏ</button>
                <button className="btn-buy">Mua ngay</button>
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
              <p>
                Áo babydoll kẻ sọc Lumen, áo kiểu sọc tay ngắn cổ V viền ren dáng xòe phồng – Lamy Top
              </p>
              <p>
                Lamy Top là mẫu áo kiểu dáng babydoll sọc tay ngắn từ thương hiệu Lumen Thiết kế hướng đến phong cách nữ tính, trẻ trung, phù hợp cho nhu cầu mặc hằng ngày khi đi học, đi làm, dạo phố hoặc cà phê cùng bạn bè.
              </p>
              <p>
                Sản phẩm sở hữu phom dáng babydoll xòe phồng nhẹ, hỗ trợ che khuyết điểm phần bụng và hông. Thiết kế cổ V kết hợp viền ren tỉ mỉ tạo điểm nhấn cho phần thân trên. Họa tiết kẻ sọc dọc kết hợp cùng phần tay ngắn bo phồng mang lại sự hài hòa cho tổng thể trang phục.
              </p>
              <p>
                Sản phẩm sử dụng chất liệu Kate, bề mặt vải mịn, giữ phom dáng tốt, ít nhăn và thoáng mát. Tone màu Xanh (Blue) kết hợp họa tiết kẻ sọc trang nhã, dễ dàng phối cùng các loại trang phục như quần jeans, quần shorts hay chân váy.
              </p>
              <p>
                📌 (Nàng vui lòng tham khảo bảng size Lumen để chọn size phù hợp nhất nhé!)
              </p>
              <p>📋 THÔNG TIN SẢN PHẨM</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}