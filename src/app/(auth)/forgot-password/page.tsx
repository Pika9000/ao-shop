"use client";

import { Quicksand } from "next/font/google";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import "./style.css";

const quicksand = Quicksand({
  weight: ["400", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-quicksand",
});

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);

  // Dữ liệu người dùng
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Trạng thái giao diện
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Đếm ngược thời gian gửi lại OTP
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  // Hàm gọi API chung
  async function callApi(url: string, data: object) {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      const firstError = result.errors?.[0]?.message;

      throw new Error(
        firstError || result.message || "Đã xảy ra lỗi. Vui lòng thử lại.",
      );
    }

    return result;
  }

  // BƯỚC 1: GỬI OTP
  async function handleSendOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Vui lòng nhập email.");
      return;
    }

    try {
      setLoading(true);

      const result = await callApi("/api/auth/forgot-password", {
        email: cleanEmail,
      });

      setEmail(cleanEmail);
      setCountdown(60);
      setStep(2);

      setSuccess(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi mã OTP.");
    } finally {
      setLoading(false);
    }
  }

  // BƯỚC 2: XÁC MINH OTP
  async function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("OTP phải gồm đúng 6 chữ số.");
      return;
    }

    try {
      setLoading(true);

      const result = await callApi("/api/auth/verify-reset-otp", {
        email,
        code: otp,
      });

      setStep(3);
      setSuccess(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xác minh OTP.");
    } finally {
      setLoading(false);
    }
  }

  // GỬI LẠI OTP
  async function handleResendOtp() {
    if (countdown > 0 || loading) return;

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const result = await callApi("/api/auth/forgot-password", {
        email,
      });

      setCountdown(60);
      setOtp("");
      setSuccess(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi lại OTP.");
    } finally {
      setLoading(false);
    }
  }

  // BƯỚC 3: ĐẶT LẠI MẬT KHẨU
  async function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }

    if (newPassword.length > 128) {
      setError("Mật khẩu không được vượt quá 128 ký tự.");
      return;
    }

    if (!/[A-Z]/.test(newPassword)) {
      setError("Mật khẩu phải có ít nhất 1 chữ cái viết hoa.");
      return;
    }

    if (!/[0-9]/.test(newPassword)) {
      setError("Mật khẩu phải có ít nhất 1 chữ số.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    try {
      setLoading(true);

      const result = await callApi("/api/auth/reset-password", {
        email,
        code: otp,
        newPassword,
      });

      setCompleted(true);
      setSuccess(result.message || "Đổi mật khẩu thành công.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể đổi mật khẩu.");
    } finally {
      setLoading(false);
    }
  }

  // Quay lại bước trước
  function handleBackToEmail() {
    setStep(1);
    setError("");
    setSuccess("");
    setOtp("");
  }

  return (
    <div className={`inner-page ${quicksand.className}`}>
      <main className="inner">
        {/* CỘT TRÁI */}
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

        {/* CỘT PHẢI */}
        <div className="inner-form-container">
          {/* LOGO */}
          <div className="inner-brand">
            <Link href="/" className="inner-brand-link">
              <img
                src="/images/logo-5.png"
                className="inner-brand-logo-icon"
                alt="Lumen Logo"
              />
            </Link>
          </div>

          {/* HEADER */}
          <header className="inner-header">
            <h1 className="inner-header-title">Quên mật khẩu</h1>

            <p className="inner-header-subtitle">
              Bạn đã nhớ mật khẩu?{" "}
              <Link href="/login" className="inner-header-link">
                Đăng nhập ngay
              </Link>
            </p>
          </header>

          {/* STEPPER */}
          <div className="fp-stepper">
            <div className={`fp-step ${step >= 1 ? "active" : ""}`}>
              <span>1</span> Xác minh
            </div>

            <div className="fp-step-line" />

            <div className={`fp-step ${step >= 2 ? "active" : ""}`}>
              <span>2</span> Nhập OTP
            </div>

            <div className="fp-step-line" />

            <div className={`fp-step ${step >= 3 ? "active" : ""}`}>
              <span>3</span> Mật khẩu mới
            </div>
          </div>

          {/* THÔNG BÁO */}
          {error && (
            <div className="fp-message fp-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="fp-message fp-success" role="status">
              {success}
            </div>
          )}

          {/* BƯỚC 1: EMAIL */}
          {step === 1 && (
            <form className="inner-form" onSubmit={handleSendOtp}>
              <p className="fp-desc">
                Nhập địa chỉ email đã đăng ký tài khoản Lumen. Chúng tôi sẽ gửi
                mã xác nhận gồm 6 chữ số để giúp bạn đặt lại mật khẩu.
              </p>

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
                    placeholder="vidu@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    maxLength={254}
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Đang gửi..." : "Gửi mã OTP"}
              </button>
            </form>
          )}

          {/* BƯỚC 2: OTP */}
          {step === 2 && (
            <form className="inner-form" onSubmit={handleVerifyOtp}>
              <p className="fp-desc">
                Mã xác nhận 6 chữ số đã được gửi đến <strong>{email}</strong>.{" "}
                <button
                  type="button"
                  className="fp-text-btn"
                  onClick={handleBackToEmail}
                  disabled={loading}
                >
                  Đổi email
                </button>
              </p>

              <div className="form-group">
                <label htmlFor="otp" className="form-group-label">
                  Nhập mã OTP *
                </label>

                <div className="form-group-input-wrapper">
                  <img
                    src="/images/shield-check.png"
                    alt="OTP Icon"
                    className="form-group-icon"
                  />

                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    id="otp"
                    name="otp"
                    className="form-group-input"
                    placeholder="Nhập 6 chữ số"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-options">
                <span className="fp-timer">
                  {countdown > 0 ? (
                    <>
                      Gửi lại mã sau <strong>{countdown}s</strong>
                    </>
                  ) : (
                    "Bạn chưa nhận được mã?"
                  )}
                </span>

                <button
                  type="button"
                  className="form-options-forgot fp-text-btn"
                  onClick={handleResendOtp}
                  disabled={countdown > 0 || loading}
                >
                  {loading ? "Đang gửi..." : "Gửi lại!"}
                </button>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Đang xác minh..." : "Xác nhận mã OTP"}
              </button>
            </form>
          )}

          {/* BƯỚC 3: MẬT KHẨU MỚI */}
          {step === 3 && !completed && (
            <form className="inner-form" onSubmit={handleResetPassword}>
              <p className="fp-desc">
                Tạo mật khẩu mới cho tài khoản của bạn. Mật khẩu mới nên khác
                với mật khẩu cũ để đảm bảo an toàn.
              </p>

              <div className="form-group">
                <label htmlFor="newPassword" className="form-group-label">
                  Mật khẩu mới *
                </label>

                <div className="form-group-input-wrapper">
                  <img
                    src="/images/lock.png"
                    alt="Lock Icon"
                    className="form-group-icon"
                  />

                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    className="form-group-input"
                    placeholder="Nhập mật khẩu mới"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <ul className="fp-checklist">
                <li>• Ít nhất 8 ký tự</li>
                <li>• Có ít nhất 1 chữ cái viết hoa (A-Z)</li>
                <li>• Có ít nhất 1 chữ số (0-9)</li>
              </ul>

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-group-label">
                  Nhập lại mật khẩu *
                </label>

                <div className="form-group-input-wrapper">
                  <img
                    src="/images/lock.png"
                    alt="Lock Icon"
                    className="form-group-icon"
                  />

                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    className="form-group-input"
                    placeholder="Nhập lại mật khẩu mới"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Đang cập nhật..." : "Hoàn tất đổi mật khẩu"}
              </button>
            </form>
          )}

          {/* ĐỔI MẬT KHẨU THÀNH CÔNG */}
          {completed && (
            <div className="fp-completed">
              <h2>Đổi mật khẩu thành công!</h2>

              <p>
                Mật khẩu tài khoản LUMEN của bạn đã được cập nhật. Hãy đăng nhập
                bằng mật khẩu mới.
              </p>

              <Link href="/login" className="btn btn-primary">
                Đăng nhập ngay
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
