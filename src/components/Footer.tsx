import React from 'react';
import Link from 'next/link';
import './Footer.css';

export const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container-footer">
        <div className="inner-wrap-footer">
            <div className="inner-top-footer">
                <div className="column-footer-1">
                    <div className="inner-img-logo">
                        <img src="images/logo-5.png" />
                    </div>
                    <div className="address">
                        27 Man Thiện, Tăng Nhơn Phú, Thành phố Hồ Chí Minh
                    </div>
                    <div className="email">
                        <p className="email-item">
                            <span className="email-label">
                                Email: 
                            </span>
                            <a href="tel:0775665912" className="email-address">
                                cskh@lumen.vn
                            </a>
                        </p>
                    </div>
                    <div className="footer-hotline">
                        <p className="hotline-item">
                            <span className="hotline-label">
                                Chăm sóc khách hàng: 
                            </span>
                            <a href="tel:0775665912" className="hotline-number">
                                0775 665 912
                            </a>
                        </p>
                        <p className="hotline-item">
                            <span className="hotline-label">
                                Tư vấn bán hàng: 
                                </span>
                            <a href="tel:0902600912" className="hotline-number">
                                0902 600 912
                            </a>
                        </p>
                    </div>
                    <div className="footer-social">
                        <a href="#" className="social-item">
                            <i className="fi fi-brands-facebook"></i>
                        </a>
                        <a href="#" className="social-item">
                            <i className="fi fi-brands-instagram"></i>
                        </a>
                        <a href="#" className="social-item">
                            <i className="fi fi-brands-tik-tok"></i>
                        </a>
                    </div>
                    <div className="footer-payment">
                        <h6 className="payment-title">
                            Phương thức thanh toán được chấp nhận
                        </h6>
                        <div className="payment-list">
                            <img src="/images/momo.png" alt="momo" className="payment-icon" />
                            
                        </div>
                    </div>
                </div>
                <div className="column-footer-2">
                    <h6 className="footer-title">
                        Về LUMEN
                    </h6>
                    <ul className="footer-list">
                        <li className="footer-item">
                            <Link href="/about" className="footer-link">
                            Giới thiệu
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="/careers" className="footer-link">
                            Tuyển dụng & việc làm
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="/blog" className="footer-link">
                            Blog
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="/faq" className="footer-link">
                            FAQ
                            </Link>
                        </li>
                    </ul>
                </div>
                <div className="column-footer-3">
                    <h6 className="footer-title">
                        Chính sách khách hàng
                    </h6>
                    <ul className="footer-list">
                        <li className="footer-item">
                            <Link href="/policy/sales" className="footer-link">
                                Chính sách bán hàng
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="/policy/privacy" className="footer-link">
                                Chính sách bảo mật
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="/policy/refund" className="footer-link">
                                Chính sách hoàn tiền
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="/policy/shipping" className="footer-link">
                                Chính sách vận chuyển và giao nhận
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="/policy/payment" className="footer-link">
                                Phương thức thanh toán
                            </Link>
                        </li>
                    </ul>
                </div>
                <div className="column-footer-4">
                    <h6 className="footer-title">
                        Hệ thống chi nhánh
                    </h6>
                    <ul className="footer-list">
                        <li className="footer-item">
                            <Link href="#" className="footer-link">
                                LUMEN Tô Vĩnh Diện
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="#" className="footer-link">
                                LUMEN Sư Vạn Hạnh
                            </Link>
                        </li>
                        <li className="footer-item">
                            <Link href="#" className="footer-link">
                                LUMEN Nguyễn Gia Trí
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;