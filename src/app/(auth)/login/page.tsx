"use client";

import { Quicksand } from "next/font/google";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "./style.css";
import { getSession, signIn } from "next-auth/react";

const quicksand = Quicksand({
  weight: ["400", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-quicksand",
});

export default function LoginPage() {
  const router = useRouter(); // biến chuyển hướng
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsLoading(true);
    setErrorMessage("");

    const formData = new FormData(e.currentTarget);

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setErrorMessage("Email hoặc mật khẩu không chính xác.");
        return;
      }

      if (result?.ok) {
        const session = await getSession();
        if (session?.user?.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/");
        }
        router.refresh();
      }
    } catch (error) {
      console.error("Lỗi đăng nhập:", error);

      setErrorMessage("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className={`inner-page ${quicksand.className}`}>
        {/* Container chính */}
        <main className="inner">
          {/* CỘT TRÁI: Hình ảnh Banner thời trang */}
          <div className="inner-banner">
            <img
              src="/images/anh-2.jpg"
              alt="Lumen Fashion Model"
              className="inner-image"
            />
            <div className="inner-overlay-text">
              <h2>
                JOIN THE
                <br />
                FASHION
                <br />
                MOVEMENT.
              </h2>
            </div>
          </div>

          {/* CỘT PHẢI: Khung Form Đăng nhập */}
          <div className="inner-form-container">
            {/* Logo LUMEN góc trên Form */}
            <div className="inner-brand">
              <Link href="/" className="inner-brand-link">
                <img
                  src="/images/logo-5.png"
                  className="inner-brand-logo-icon"
                  alt="Lumen Logo"
                />
              </Link>
            </div>

            {/* Header tiêu đề */}
            <header className="inner-header">
              <h1 className="inner-header-title">Chào Mừng Trở Lại!</h1>
              <p className="inner-header-subtitle">
                Bạn chưa có tài khoản?{" "}
                <Link href="/register" className="inner-header-link">
                  đăng ký
                </Link>
              </p>
            </header>

            {/* Hiển thị lỗi trực quan nếu có */}
            {errorMessage && (
              <div
                className="auth-error-alert"
                style={{ color: "red", marginBottom: "15px", fontSize: "14px" }}
              >
                ⚠️ {errorMessage}
              </div>
            )}

            {/* Form nhập liệu chính */}
            <form className="inner-form" onSubmit={handleSubmit}>
              {/* Field: Email / Username */}
              <div className="form-group">
                <label htmlFor="email" className="form-group-label">
                  Email đăng nhập *
                </label>
                <div className="form-group-input-wrapper">
                  <img
                    src="/images/envelope.png"
                    alt="Email Icon"
                    className="form-group-icon"
                  />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-group-input"
                    placeholder="Email"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {/* Field: Password */}
              <div className="form-group">
                <label htmlFor="password" className="form-group-label">
                  Mật khẩu *
                </label>
                <div className="form-group-input-wrapper">
                  <img
                    src="/images/lock.png"
                    alt="Lock Icon"
                    className="form-group-icon"
                  />
                  <input
                    type="password"
                    id="password"
                    name="password"
                    className="form-group-input"
                    placeholder="Nhập mật khẩu"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {/* Quên mật khẩu */}
              <div className="form-options">
                <Link href="/forgot-password" className="form-options-forgot">
                  Quên mật khẩu?
                </Link>
              </div>

              {/* Nút Submit */}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>

              {/* Đăng nhập Google */}
              <div className="form-social">
                <button
                  type="button"
                  className="btn btn-google"
                  onClick={() => signIn("google", { callbackUrl: "/" })}
                >
                  <img
                    src="https://www.svgrepo.com/show/475656/google-color.svg"
                    alt="Google"
                    className="btn-icon"
                  />
                  Đăng nhập với Google
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </>
  );
}
