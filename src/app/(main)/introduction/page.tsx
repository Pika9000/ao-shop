'use client';

import React from 'react';
import Link from 'next/link';
import './style.css';

export default function Introduction() {
  return (
    <div className="intro-page">
      <div className="container-one">
        <div className="inner-wrap">
          <div className="inner-logo">
            <img src="/images/logo-5.png" alt="Logo Lumen" />
          </div>
        </div>
      </div>

      <div className="section-one">
        <div className="container-two">
          <div className="inner-wrap">
            {/* Phần mở đầu */}
            <div className="inner-header">
              <h1>LUMEN — Định Hình Phong Cách Nam Giới Hiện Đại</h1>
              <p className="inner-desc">
                <strong>LUMEN</strong> là thương hiệu thời trang nam hướng đến sự giao thoa giữa
                phong cách tối giản (Minimalism) và tinh thần đường phố trẻ trung (Streetwear).
                Ra đời với mong muốn giúp phái mạnh xây dựng tủ đồ tinh gọn nhưng vẫn đậm chất riêng,
                LUMEN tập trung vào những thiết kế có tính ứng dụng cao, dễ phối hợp và bền bỉ theo thời gian.
              </p>
            </div>

            {/* Triết lý thiết kế */}
            <div className="inner-block">
              <h2>Triết Lý Thiết Kế</h2>
              <div className="inner-grid">
                <div className="inner-item">
                  <h6>Tối giản nhưng không đơn điệu</h6>
                  <p>
                    Tiết chế các chi tiết rườm rà, tập trung vào đường cắt may gọn gàng và phom dáng
                    hiện đại, tôn lên vóc dáng nam giới Việt.
                  </p>
                </div>

                <div className="inner-item">
                  <h6>Chất liệu làm nền tảng</h6>
                  <p>
                    Ưu tiên các dòng vải thoáng khí như cotton dày dặn, denim wash xử lý kỹ bề mặt
                    và giữ phom tốt sau nhiều lần giặt.
                  </p>
                </div>

                <div className="inner-item">
                  <h6>Linh hoạt trong mọi hoàn cảnh</h6>
                  <p>
                    Dễ dàng biến hóa từ năng động, phóng khoáng khi dạo phố đến chỉn chu, lịch sự
                    khi đi học, đi làm hay gặp gỡ bạn bè.
                  </p>
                </div>
              </div>
            </div>

            {/* Dòng sản phẩm chủ đạo */}
            <div className="inner-block">
              <h2>Dòng Sản Phẩm Chủ Đạo</h2>
              <ul className="inner-list">
                <li>
                  <strong>Áo khoác & Outerwear:</strong> Các thiết kế áo khoác denim wash bạc, jacket
                  form rộng tạo điểm nhấn cá tính cho tổng thể trang phục.
                </li>
                <li>
                  <strong>Áo thun & Áo sơ mi:</strong> Bảng màu trung tính chủ đạo (đen, trắng, xám, be)
                  giúp việc phối đồ hằng ngày trở nên nhanh chóng và hiệu quả.
                </li>
                <li>
                  <strong>Quần & Trang phục thường ngày:</strong> Đa dạng từ quần jeans, quần kaki đến
                  quần ống suông với độ đứng phom chuẩn xác.
                </li>
              </ul>
            </div>

            {/* Cam kết từ LUMEN */}
            <div className="inner-block">
              <h2>Cam Kết Từ LUMEN</h2>
              <div className="inner-grid">
                <div className="inner-item">
                  <h6>Sản phẩm đúng mô tả</h6>
                  <p>
                    Hình ảnh, chất liệu và bảng thông số kích thước luôn được cung cấp minh bạch,
                    sát với thực tế.
                  </p>
                </div>

                <div className="inner-item">
                  <h6>Hỗ trợ đổi size linh hoạt</h6>
                  <p>
                    Hỗ trợ đổi kích cỡ hoặc đổi sản phẩm trong vòng 7 ngày kể từ khi nhận hàng nếu
                    chưa qua sử dụng.
                  </p>
                </div>

                <div className="inner-item">
                  <h6>Đồng hành cùng khách hàng</h6>
                  <p>
                    Đội ngũ tư vấn sẵn sàng hỗ trợ chọn size theo chiều cao, cân nặng và giải đáp
                    nhanh chóng mọi thắc mắc.
                  </p>
                </div>
              </div>
            </div>

            {/* Nút điều hướng sang trang sản phẩm */}
            <div className="inner-action">
              <Link href="/products" className="inner-btn">
                Khám phá bộ sưu tập
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}