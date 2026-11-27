'use client';

import { Quicksand } from 'next/font/google';
import React, { useState } from 'react';
import Link from 'next/link';
import './style.css';

const quicksand = Quicksand({
  weight: ['400', '600', '700'],
  subsets: ['latin', 'vietnamese'],
  variable: '--font-quicksand',
});

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');

  return (
    <div className={`inner-page ${quicksand.className}`}>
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

        {/* CỘT PHẢI: Khung Form Quên mật khẩu */}
        <div className="inner-form-container">
          {/* Logo LUMEN */}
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
            <h1 className="inner-header-title">Quên mật khẩu</h1>
            <p className="inner-header-subtitle">
              Bạn đã nhớ mật khẩu?{' '}
              <Link href="/login" className="inner-header-link">
                Đăng nhập ngay
              </Link>
            </p>
          </header>

          {/* Thanh tiến trình 3 bước */}
          <div className="fp-stepper">
            <div className={`fp-step ${step >= 1 ? 'active' : ''}`}>
              <span>1</span> Xác minh
            </div>
            <div className="fp-step-line" />
            <div className={`fp-step ${step >= 2 ? 'active' : ''}`}>
              <span>2</span> Nhập OTP
            </div>
            <div className="fp-step-line" />
            <div className={`fp-step ${step >= 3 ? 'active' : ''}`}>
              <span>3</span> Mật khẩu mới
            </div>
          </div>

          {/* BƯỚC 1: NHẬP EMAIL */}
          {step === 1 && (
            <form
              className="inner-form"
              onSubmit={(e) => {
                e.preventDefault();
                setStep(2);
              }}
            >
              <p className="fp-desc">
                Nhập địa chỉ email đã đăng ký tài khoản Lumen. Chúng tôi sẽ gửi mã
                xác nhận gồm 6 chữ số để giúp bạn đặt lại mật khẩu.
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
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                Gửi mã OTP
              </button>
            </form>
          )}

          {/* BƯỚC 2: NHẬP MÃ OTP */}
          {step === 2 && (
            <form
              className="inner-form"
              onSubmit={(e) => {
                e.preventDefault();
                setStep(3);
              }}
            >
              <p className="fp-desc">
                Mã xác nhận 6 chữ số đã được gửi đến{' '}
                <strong>{email || 'email của bạn'}</strong>.{' '}
                <button
                  type="button"
                  className="fp-text-btn"
                  onClick={() => setStep(1)}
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
                    maxLength={6}
                    id="otp"
                    name="otp"
                    className="form-group-input"
                    placeholder="Nhập 6 chữ số"
                  />
                </div>
              </div>

              <div className="form-options">
                <span className="fp-timer">
                  Gửi lại mã sau <strong>60s</strong>
                </span>
                <button type="button" className="form-options-forgot fp-text-btn">
                  Gửi lại!
                </button>
              </div>

              <button type="submit" className="btn btn-primary">
                Xác nhận mã OTP
              </button>

            </form>
          )}

          {/* BƯỚC 3: ĐẶT MẬT KHẨU MỚI */}
          {step === 3 && (
            <form
              className="inner-form"
              onSubmit={(e) => e.preventDefault()}
            >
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
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                Hoàn tất đổi mật khẩu
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}