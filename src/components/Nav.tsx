"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import "./Nav.css";
import { useFavorites } from "@/contexts/FavoriteContext";
import { useCart } from "@/contexts/CartContext";
import { useRouter } from "next/navigation";

export const Nav: React.FC = () => {
  // Lấy thông tin đăng nhập từ NextAuth
  const { data: session, status } = useSession();

  // Lấy số lượng sản phẩm yêu thích
  const { favoriteCount } = useFavorites();

  // lấy số lượng giỏ hàng
  const { cartCount, loadingCart } = useCart();

  // Quản lý trạng thái đóng/mở menu tài khoản
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  // Tham chiếu đến khu vực tài khoản
  const accountRef = useRef<HTMLDivElement>(null);

  // phần tìm kiếm
  const router = useRouter();

  // Từ khóa đang nhập
  const [searchKeyword, setSearchKeyword] = useState("");

  // Lịch sử tìm kiếm
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Từ khóa đề xuất
  const suggestedKeywords = [
    "Áo khoác",
    "Áo thun",
    "Áo polo",
    "Áo sơ mi",
    "Áo phông",
  ];

  // Đọc lịch sử tìm kiếm từ localStorage khi component được tải
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem("lumen_search_history");

      if (!savedHistory) return;

      const parsedHistory: unknown = JSON.parse(savedHistory);

      if (Array.isArray(parsedHistory)) {
        const validHistory = parsedHistory
          .filter(
            (item): item is string =>
              typeof item === "string" && item.trim().length > 0,
          )
          .map((item) => item.trim());

        // Loại bỏ từ khóa trùng nhau, không phân biệt hoa thường
        const uniqueHistory = Array.from(
          new Map(
            validHistory.map((item) => [item.toLowerCase(), item]),
          ).values(),
        ).slice(0, 8);

        setSearchHistory(uniqueHistory);
      }
    } catch (error) {
      console.error("Không thể đọc lịch sử tìm kiếm:", error);
    }
  }, []);

  // Lưu lịch sử tìm kiếm
  const saveSearchHistory = (keyword: string) => {
    const normalizedKeyword = keyword.trim();

    if (!normalizedKeyword) return;

    const updatedHistory = [
      normalizedKeyword,
      ...searchHistory.filter(
        (item) => item.toLowerCase() !== normalizedKeyword.toLowerCase(),
      ),
    ].slice(0, 8);

    setSearchHistory(updatedHistory);

    try {
      localStorage.setItem(
        "lumen_search_history",
        JSON.stringify(updatedHistory),
      );
    } catch (error) {
      console.error("Không thể lưu lịch sử tìm kiếm:", error);
    }
  };

  // Thực hiện tìm kiếm
  const handleSearch = (keyword: string) => {
    const normalizedKeyword = keyword.trim();

    if (!normalizedKeyword) return;

    saveSearchHistory(normalizedKeyword);
    setSearchKeyword(normalizedKeyword);

    router.push(`/search?q=${encodeURIComponent(normalizedKeyword)}`);
  };

  // Xóa một từ khóa khỏi lịch sử
  const removeSearchHistory = (keyword: string) => {
    const updatedHistory = searchHistory.filter((item) => item !== keyword);

    setSearchHistory(updatedHistory);

    try {
      localStorage.setItem(
        "lumen_search_history",
        JSON.stringify(updatedHistory),
      );
    } catch (error) {
      console.error("Không thể cập nhật lịch sử tìm kiếm:", error);
    }
  };

  // Xóa toàn bộ lịch sử
  const clearSearchHistory = () => {
    setSearchHistory([]);

    try {
      localStorage.removeItem("lumen_search_history");
    } catch (error) {
      console.error("Không thể xóa lịch sử tìm kiếm:", error);
    }
  };

  // Đóng dropdown khi nhấn ra bên ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target as Node)
      ) {
        setIsAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Đóng dropdown khi nhấn phím Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAccountOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Xử lý đăng xuất
  const handleLogout = async () => {
    setIsAccountOpen(false);

    await signOut({
      callbackUrl: "/",
    });
  };

  // Lấy thông tin người dùng
  const user = session?.user;
  const isLoggedIn = status === "authenticated";

  return (
    <div className="Nav">
      <header className="header">
        <div className="header-container">
          <div className="row">
            <div className="col-12">
              <div className="inner-main">
                {/* Logo */}
                <div className="inner-logo">
                  <Link href="/">
                    <img src="/images/logo-5.png" alt="Logo Lumen" />
                  </Link>
                </div>

                {/* Menu điều hướng */}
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

                {/* Các nút chức năng */}
                <div className="inner-icon">
                  <div className="inner-wrap">
                    {/* Tìm kiếm */}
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

                    {/* Yêu thích */}
                    <Link
                      href="/wishlist"
                      className="wishlist-link"
                      aria-label={`Danh sách yêu thích: ${favoriteCount} sản phẩm`}
                    >
                      <i className="fi fi-rr-heart"></i>

                      {favoriteCount > 0 && (
                        <span className="wishlist-count">
                          {favoriteCount > 99 ? "99+" : favoriteCount}
                        </span>
                      )}
                    </Link>

                    {/* Giỏ hàng */}
                    <Link
                      href="/cart"
                      className="cart-link"
                      aria-label={`Giỏ hàng, ${cartCount} sản phẩm`}
                    >
                      <i className="fi fi-rr-shopping-bag"></i>

                      {!loadingCart && cartCount > 0 && (
                        <span className="cart-count">
                          {cartCount > 99 ? "99+" : cartCount}
                        </span>
                      )}
                    </Link>

                    {/* Tài khoản */}
                    <div className="account-wrapper" ref={accountRef}>
                      {status === "loading" ? (
                        // Đang tải thông tin đăng nhập
                        <button
                          type="button"
                          className="btn-user"
                          aria-label="Đang tải tài khoản"
                          disabled
                        >
                          <i className="fi fi-rr-circle-user"></i>
                        </button>
                      ) : !isLoggedIn ? (
                        // Chưa đăng nhập
                        <Link
                          href="/login"
                          className="btn-user"
                          aria-label="Đăng nhập"
                        >
                          <i className="fi fi-rr-circle-user"></i>
                        </Link>
                      ) : (
                        // Đã đăng nhập
                        <>
                          <button
                            type="button"
                            className="btn-user-logged"
                            onClick={() =>
                              setIsAccountOpen((previous) => !previous)
                            }
                            aria-label="Tài khoản của tôi"
                            aria-expanded={isAccountOpen}
                            aria-haspopup="true"
                          >
                            {user?.image ? (
                              <img
                                src={user.image}
                                alt="Ảnh đại diện"
                                className="account-avatar"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <i className="fi fi-rr-circle-user"></i>
                            )}

                            <span className="account-name">
                              {user?.name || user?.email || "Tài khoản"}
                            </span>

                            <i className="fi fi-rr-angle-small-down account-arrow"></i>
                          </button>

                          {/* Dropdown tài khoản */}
                          {isAccountOpen && (
                            <div className="account-dropdown">
                              <div className="account-info">
                                {user?.image ? (
                                  <img
                                    src={user.image}
                                    alt="Ảnh đại diện"
                                    className="account-avatar-large"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="account-avatar-placeholder">
                                    <i className="fi fi-rr-user"></i>
                                  </div>
                                )}

                                <div className="account-info-text">
                                  <strong>
                                    {user?.name || "Người dùng Lumen"}
                                  </strong>

                                  <span>{user?.email}</span>
                                </div>
                              </div>

                              <div className="account-divider"></div>

                              <Link
                                href="/profile"
                                className="account-menu-item"
                                onClick={() => setIsAccountOpen(false)}
                              >
                                <i className="fi fi-rr-user"></i>
                                <span>Thông tin tài khoản</span>
                              </Link>

                              <button
                                type="button"
                                className="account-menu-item account-logout"
                                onClick={handleLogout}
                              >
                                <i className="fi fi-rr-sign-out-alt"></i>
                                <span>Đăng xuất</span>
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Khung tìm kiếm */}
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="searchOffcanvas"
        aria-labelledby="searchOffcanvasLabel"
        style={{ width: "480px", maxWidth: "100%" }}
      >
        <div className="offcanvas-header pb-2 pt-4 px-4">
          <button
            type="button"
            className="border-0 bg-transparent p-0 fs-5 text-dark"
            data-bs-dismiss="offcanvas"
            aria-label="Đóng tìm kiếm"
          >
            <i className="fi fi-rr-arrow-left"></i>
          </button>

          <h5 className="mb-0 fw-bold ms-4" id="searchOffcanvasLabel">
            Tìm kiếm
          </h5>

          <div style={{ width: "20px" }}></div>
        </div>

        <div className="offcanvas-body px-4 pt-3">
          {/* Ô nhập từ khóa */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSearch(searchKeyword);
            }}
          >
            <div className="d-flex align-items-center bg-light rounded-pill px-3 py-2 mb-4">
              <input
                type="text"
                className="form-control border-0 bg-transparent shadow-none p-0"
                placeholder="Tìm kiếm sản phẩm..."
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
                aria-label="Nhập từ khóa tìm kiếm"
              />

              {searchKeyword && (
                <button
                  type="button"
                  className="border-0 bg-transparent text-secondary ms-2"
                  onClick={() => setSearchKeyword("")}
                  aria-label="Xóa nội dung tìm kiếm"
                >
                  <i className="fi fi-rr-cross-small"></i>
                </button>
              )}

              <button
                type="submit"
                className="border-0 bg-transparent ms-2 text-dark"
                aria-label="Tìm kiếm"
              >
                <i className="fi fi-rr-search"></i>
              </button>
            </div>
          </form>

          {/* Lịch sử tìm kiếm */}
          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">Tìm kiếm gần đây</h6>

              {searchHistory.length > 0 && (
                <button
                  type="button"
                  className="border-0 bg-transparent p-0 text-secondary"
                  style={{ fontSize: "14px" }}
                  onClick={clearSearchHistory}
                >
                  Xóa tất cả
                </button>
              )}
            </div>

            {searchHistory.length > 0 ? (
              <ul className="list-unstyled mb-0">
                {searchHistory.map((keyword, index) => (
                  <li
                    key={`${keyword}-${index}`}
                    className="d-flex justify-content-between align-items-center py-2 border-bottom"
                  >
                    <button
                      type="button"
                      className="border-0 bg-transparent p-0 text-dark text-start flex-grow-1"
                      onClick={() => handleSearch(keyword)}
                      data-bs-dismiss="offcanvas"
                    >
                      <i className="fi fi-rr-time-past me-2 text-secondary"></i>
                      {keyword}
                    </button>

                    <button
                      type="button"
                      className="border-0 bg-transparent text-secondary"
                      onClick={() => removeSearchHistory(keyword)}
                      aria-label={`Xóa từ khóa ${keyword}`}
                    >
                      <i className="fi fi-rr-cross-small"></i>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-secondary small mb-0">
                Chưa có lịch sử tìm kiếm.
              </p>
            )}
          </div>

          {/* Từ khóa đề xuất */}
          <div>
            <h6 className="fw-bold mb-3">Từ khóa được đề xuất</h6>

            <div className="d-flex flex-wrap gap-2">
              {suggestedKeywords.map((keyword) => (
                <button
                  key={keyword}
                  type="button"
                  className="badge rounded-pill bg-light text-dark fw-normal px-3 py-2 border-0"
                  style={{ cursor: "pointer" }}
                  onClick={() => handleSearch(keyword)}
                  data-bs-dismiss="offcanvas"
                >
                  {keyword}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Nav;
