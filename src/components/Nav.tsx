import React from 'react';
import Link from 'next/link';
import './Nav.css';

export const Nav: React.FC = () => {
  return (
    <div className="Nav">
      <header className="header">
        <div className="header-container">
          <div className="row">
            <div className="col-12">
              <div className="inner-main">
                {/* Cụm bên trái: Logo */}
                <div className="inner-logo">
                  <Link href="/">
                    <img 
                      src="/images/logo-5.png" 
                      alt="Logo Lumen" 
                    />
                  </Link>
                </div>

                {/* Cụm ở giữa: Menu điều hướng */}
                <nav className="inner-menu" aria-label="Điều hướng chính">
                  <ul className="nav-list">
                    <li>
                      <Link href="/" className="menu-1">
                        Trang chủ
                      </Link>
                    </li>
                    <li>
                      <Link href="/products" className="menu-2">
                        Sản phẩm
                      </Link>
                    </li>
                    <li>
                      <Link href="/sale" className="menu-3">
                        Sale
                      </Link>
                    </li>
                    <li>
                      <Link href="/introduction" className="menu-4">
                        Giới thiệu
                      </Link>
                    </li>
                  </ul>
                </nav>

                {/* Cụm bên phải: Các nút chức năng */}
                <div className="inner-icon">
                  <div className="inner-wrap">
                    {/* Đổi từ Link sang button để kích hoạt Offcanvas */}
                    <button
                      type="button"
                      className="btn-search border-0 bg-transparent p-0"
                      data-bs-toggle="offcanvas"
                      data-bs-target="#searchOffcanvas"
                      aria-controls="searchOffcanvas"
                      aria-label="Tìm kiếm"
                    >
                      <i className="fi fi-rr-search"></i>
                    </button>

                    <Link href="/wishlist" aria-label="Danh sách yêu thích">
                      <i className="fi fi-rr-heart"></i>
                    </Link>

                    <Link href="/cart" aria-label="Giỏ hàng">
                      <i className="fi fi-rr-shopping-bag"></i>
                    </Link>

                    <Link href="/login" className="btn-user" aria-label="Tài khoản">
                      <i className="fi fi-rr-circle-user"></i>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Khung tìm kiếm  */}
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="searchOffcanvas"
        aria-labelledby="searchOffcanvasLabel"
        style={{ width: '480px', maxWidth: '100%' }}
      >
        <div className="offcanvas-header pb-2 pt-4 px-4">
          <button
            type="button"
            className="border-0 bg-transparent p-0 fs-5 text-dark"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          >
            <i className="fi fi-rr-arrow-left"></i>
          </button>
        </div>

        <div className="offcanvas-body px-4 pt-2">
          <div className="d-flex align-items-center bg-light rounded-pill px-3 py-2 mb-4">
            <i className="fi fi-rr-search text-secondary me-2"></i>
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none p-0"
              placeholder="Tìm kiếm sản phẩm"
            />
          </div>

          <div className="mb-4">
            <h6 className="fw-bold mb-3">Tìm kiếm gần đây</h6>
            <ul className="list-unstyled mb-3">
              <li className="py-1" style={{ cursor: 'pointer' }}>
                áo
              </li>
            </ul>
            <button
              type="button"
              className="border-0 bg-transparent p-0 text-secondary"
              style={{ fontSize: '14px' }}
            >
              Xóa Tất Cả
            </button>
          </div>

          <div>
            <h6 className="fw-bold mb-3">Từ khóa được đề xuất</h6>
            <div className="d-flex flex-wrap gap-2">
              <span className="badge rounded-pill bg-light text-dark fw-normal px-3 py-2">
                Áo khoác Denim
              </span>
              <span className="badge rounded-pill bg-light text-dark fw-normal px-3 py-2">
                Áo thun Streetwear
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Nav;