import assert from "node:assert/strict"
import bcrypt from "bcryptjs"
import { PrismaClient } from "@prisma/client"

const BASE = "http://localhost:3000"
const jar = new Map()

function saveCookies(res) {
  for (const raw of res.headers.getSetCookie()) {
    const [pair, ...attrs] = raw.split(";").map((s) => s.trim())
    const eq = pair.indexOf("=")
    if (eq === -1) continue
    const name = pair.slice(0, eq)
    const val = pair.slice(eq + 1)
    const expired = attrs.some((a) => /^max-age=0$/i.test(a)) || val === ""
    if (expired) jar.delete(name)
    else jar.set(name, val)
  }
}

async function req(path, options = {}) {
  const cookie = [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ")
  const headers = { ...(options.headers || {}), ...(cookie ? { cookie } : {}) }
  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  saveCookies(res)
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch {}
  return { status: res.status, json, text }
}

async function loginNextAuth(email, password) {
  jar.clear()
  const csrf = await req("/api/auth/csrf")
  assert.equal(csrf.status, 200)
  const body = new URLSearchParams({
    csrfToken: csrf.json.csrfToken,
    email,
    password,
    callbackUrl: BASE,
    json: "true",
  })
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      cookie: [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; "),
    },
    body,
    redirect: "manual",
  })
  saveCookies(res)
  assert.ok(res.status === 200 || res.status === 302, `NextAuth login failed: ${res.status}`)
}

async function assertAllAdminEndpointsStatus(expectedStatus, prodId, voucherId, orderId) {
  const checks = [
    ["GET /api/admin/products", req("/api/admin/products")],
    ["POST /api/admin/products", req("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test", price: 100000, stockQuantity: 1 }),
    })],
    [`PUT /api/admin/products/${prodId}`, req(`/api/admin/products/${prodId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test", price: 100000, stockQuantity: 1 }),
    })],
    [`DELETE /api/admin/products/${prodId}`, req(`/api/admin/products/${prodId}`, { method: "DELETE" })],
    ["GET /api/admin/voucher", req("/api/admin/voucher")],
    ["POST /api/admin/voucher", req("/api/admin/voucher", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: `TMP${Date.now()}`,
        discountType: "FIXED",
        discountValue: 10000,
        isActive: true,
      }),
    })],
    [`GET /api/admin/voucher/${voucherId}`, req(`/api/admin/voucher/${voucherId}`)],
    [`PATCH /api/admin/voucher/${voucherId}`, req(`/api/admin/voucher/${voucherId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: `TMP_UPD_${Date.now()}`,
        discountType: "FIXED",
        discountValue: 20000,
        isActive: true,
      }),
    })],
    [`DELETE /api/admin/voucher/${voucherId}`, req(`/api/admin/voucher/${voucherId}`, { method: "DELETE" })],
    ["POST /api/payments/vietqr/confirm", req("/api/payments/vietqr/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    })],
  ]

  for (const [label, promise] of checks) {
    const r = await promise
    const expected =
      expectedStatus === 403 && label.includes("vietqr/confirm")
        ? 401
        : expectedStatus
    assert.equal(r.status, expected, `${label} expected ${expected}, got ${r.status}: ${r.text}`)
  }
}

const prisma = new PrismaClient()
const tempIds = { users: [], products: [], vouchers: [], orders: [] }

try {
  const password = "Password123!"
  const passwordHash = await bcrypt.hash(password, 10)

  const normalUser = await prisma.user.create({
    data: {
      name: "Normal User",
      email: `user_${Date.now()}@example.com`,
      passwordHash,
      role: "USER",
      emailVerified: new Date(),
    },
  })
  const adminUser = await prisma.user.create({
    data: {
      name: "Admin User",
      email: `admin_${Date.now()}@example.com`,
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  })
  tempIds.users.push(normalUser.id, adminUser.id)

  const tempProduct = await prisma.product.create({
    data: { name: "SP Test Guard", price: 120000, stockQuantity: 5 },
  })
  const tempVoucher = await prisma.voucher.create({
    data: {
      code: `GUARD_${Date.now()}`,
      discountType: "FIXED",
      discountValue: 15000,
      isActive: true,
    },
  })
  const tempOrder = await prisma.order.create({
    data: {
      userId: normalUser.id,
      totalAmount: 120000,
      status: "PENDING",
      paymentMethod: "VIETQR",
      shippingAddress: "Test Guard Address",
    },
  })
  tempIds.products.push(tempProduct.id)
  tempIds.vouchers.push(tempVoucher.id)
  tempIds.orders.push(tempOrder.id)

  // 1. Khách chưa đăng nhập -> 401 toàn bộ
  jar.clear()
  let r = await req("/api/admin/auth")
  assert.equal(r.status, 200)
  assert.equal(r.json.data.authenticated, false)
  await assertAllAdminEndpointsStatus(401, tempProduct.id, tempVoucher.id, tempOrder.id)

  // 2. Tài khoản USER thường -> 403 toàn bộ
  await loginNextAuth(normalUser.email, password)
  r = await req("/api/admin/auth")
  assert.equal(r.status, 200)
  assert.equal(r.json.data.authenticated, false)
  await assertAllAdminEndpointsStatus(403, tempProduct.id, tempVoucher.id, tempOrder.id)

  // 3. Tài khoản ADMIN -> CRUD sản phẩm, CRUD voucher & confirm VietQR pass hết
  await loginNextAuth(adminUser.email, password)
  r = await req("/api/admin/auth")
  assert.equal(r.status, 200)
  assert.equal(r.json.data.authenticated, true)
  assert.equal(r.json.data.user.role, "ADMIN")

  r = await req("/api/admin/products")
  assert.equal(r.status, 200)

  r = await req("/api/admin/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Áo Admin Mới", price: 299000, stockQuantity: 12 }),
  })
  assert.equal(r.status, 201)
  const createdProdId = r.json.data.id
  tempIds.products.push(createdProdId)

  r = await req(`/api/admin/products/${createdProdId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Áo Admin Sửa", price: 310000, stockQuantity: 8 }),
  })
  assert.equal(r.status, 200)
  assert.equal(Number(r.json.data.price), 310000)

  r = await req(`/api/admin/products/${createdProdId}`, { method: "DELETE" })
  assert.equal(r.status, 200)

  r = await req("/api/admin/voucher")
  assert.equal(r.status, 200)

  const code = `ADM_${Date.now()}`
  r = await req("/api/admin/voucher", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      description: "Test admin voucher",
      discountType: "FIXED",
      discountValue: 30000,
      isActive: true,
    }),
  })
  assert.equal(r.status, 201, `Create voucher failed: ${r.text}`)
  const createdVoucherId = r.json.data.id
  tempIds.vouchers.push(createdVoucherId)

  r = await req(`/api/admin/voucher/${createdVoucherId}`)
  assert.equal(r.status, 200)
  assert.equal(r.json.data.code, code)

  r = await req(`/api/admin/voucher/${createdVoucherId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      description: "Updated voucher",
      discountType: "FIXED",
      discountValue: 40000,
      isActive: false,
    }),
  })
  assert.equal(r.status, 200)
  assert.equal(r.json.data.isActive, false)

  r = await req(`/api/admin/voucher/${createdVoucherId}`, { method: "DELETE" })
  assert.equal(r.status, 200)

  r = await req("/api/payments/vietqr/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId: tempOrder.id, transactionId: "FT_ADMIN_01" }),
  })
  assert.equal(r.status, 200)
  assert.equal(r.json.data.orderStatus, "PAID")

  console.log("ALL UNIFIED ADMIN AUTH & SECURITY GUARD CHECKS PASSED")
} finally {
  if (tempIds.orders.length) {
    await prisma.order.deleteMany({ where: { id: { in: tempIds.orders } } })
  }
  if (tempIds.vouchers.length) {
    await prisma.voucher.deleteMany({ where: { id: { in: tempIds.vouchers } } })
  }
  if (tempIds.products.length) {
    await prisma.product.deleteMany({ where: { id: { in: tempIds.products } } })
  }
  if (tempIds.users.length) {
    await prisma.user.deleteMany({ where: { id: { in: tempIds.users } } })
  }
  await prisma.$disconnect()
}
