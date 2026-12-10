"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn, signOut } from "next-auth/react"

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError("Email hoặc mật khẩu không chính xác")
        return
      }

      const checkRes = await fetch("/api/admin/auth", { cache: "no-store" })
      const checkJson = await checkRes.json()
      if (!checkRes.ok || !checkJson?.data?.authenticated) {
        await signOut({ redirect: false })
        setError("Tài khoản này không có quyền Quản trị (ADMIN)")
        return
      }

      router.push("/admin")
      router.refresh()
    } catch {
      setError("Lỗi kết nối tới máy chủ")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-wrapper">
      <form className="admin-card admin-login-box" onSubmit={handleSubmit}>
        <h2 className="page-title">Đăng nhập Quản trị (Admin)</h2>
        <p className="admin-hint">Đăng nhập bằng tài khoản có quyền ADMIN</p>

        {error && <div className="admin-alert admin-alert-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập email admin"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="admin-pass">Mật khẩu</label>
          <input
            id="admin-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
            required
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Đang xử lý..." : "Đăng nhập"}
        </button>
      </form>
    </div>
  )
}
