# Báo cáo nhánh `feature/cart`

- **Nhánh gốc:** `main` (`324ba64`)
- **Nhánh làm việc:** `feature/cart`
- **Ngày thực hiện:** 2026-11-20
- **Mục tiêu:** Bổ sung hệ thống API Giỏ hàng (CRUD + kiểm tra tồn kho từ MySQL), giao diện UI `/cart`, cập nhật đặc tả [API_SPECIFICATION.md](../API_SPECIFICATION.md), triển khai trọn bộ 5 API thanh toán **VietQR & MoMo**, và gộp nhánh `origin/feature-back` (`72b8bb9`) vào `feature/cart`.

---

## 1. Danh sách file thay đổi & thêm mới

### Thêm mới
- `src/lib/cart.js`: Helper đọc/ghi cookie giỏ hàng (`readCartCookie`, `writeCartCookie`) và dựng dữ liệu giỏ hàng đối chiếu trực tiếp từ bảng `products` qua `prisma.product` (`buildCartData`).
- `src/app/(main)/cart/page.jsx`: Trang giao diện Giỏ hàng (`/cart`) được chuyển vào route group `(main)` để dùng chung `<Nav />`, tích hợp 2 nút thanh toán **VietQR** (hiển thị ảnh QR & thông tin chuyển khoản) và **MoMo** (chuyển hướng sang MoMo Sandbox và tự xác thực khi redirect về `/cart`).
- `src/lib/payment.js`: Helper cấu hình VietQR & MoMo Sandbox (`redirectUrl` mặc định trỏ về `/cart`), đối chiếu tiền từ đơn hàng/giỏ hàng phía server (`resolvePaymentOrder`), dựng ảnh VietQR (`buildVietQrData`), ký và xác thực chữ ký `HMAC-SHA256` bằng `timingSafeEqual` (`signMomoCreate`, `verifyMomoCallback`), cập nhật trạng thái đơn hàng (`markOrderPaidIfExists`), kiểm tra quyền xác nhận VietQR (`isVietQrConfirmAuthorized`).
- `src/app/api/cart/route.js`: Route Handler `GET /api/cart` và `DELETE /api/cart`.
- `src/app/api/cart/items/route.js`: Route Handler `POST /api/cart/items`.
- `src/app/api/cart/items/[id]/route.js`: Route Handler `PUT /api/cart/items/[id]` và `DELETE /api/cart/items/[id]`.
- `src/app/api/payments/vietqr/generate/route.js`: Route Handler `POST /api/payments/vietqr/generate`.
- `src/app/api/payments/vietqr/confirm/route.js`: Route Handler `POST /api/payments/vietqr/confirm`.
- `src/app/api/payments/momo/create/route.js`: Route Handler `POST /api/payments/momo/create`.
- `src/app/api/payments/momo/ipn/route.js`: Route Handler `POST /api/payments/momo/ipn`.
- `src/app/api/payments/momo/verify/route.js`: Route Handler `GET /api/payments/momo/verify`.
- `tests/cart-api.test.mjs`: Script tự kiểm tra end-to-end các API giỏ hàng và render trang `/cart`.
- `tests/payment-api.test.mjs`: Script tự kiểm tra end-to-end 5 API VietQR & MoMo (gọi thật tới MoMo Sandbox và xác nhận trạng thái trong MySQL).
- `reports/feature-cart.md`: File báo cáo thay đổi của nhánh `feature/cart`.

### Chỉnh sửa & Gộp từ `origin/feature-back` (`72b8bb9`)
- **Gộp toàn bộ Backend/Auth/UI của `origin/feature-back`:** API Auth JWT/OTP (`/api/auth/*`), API Sản phẩm (`/api/products`), Đơn hàng (`/api/orders`), Voucher (`/api/voucher/*`, `/api/admin/voucher/*`), `src/services/*`, `src/lib/auth.ts`, `src/lib/jwt.ts`, `src/lib/validators/*`, `src/middleware.ts`, các trang `(auth)` (`/login`, `/register`, `/forgot-password`) và `(main)` (`/`, `/best-selling-product`, `/category-sale`), `src/components/Nav.tsx` và bộ ảnh `public/images/*`.
- **Xử lý xung đột & tích hợp sau khi merge:**
  - `src/components/Navbar.jsx`: Xóa file cũ theo nhánh `feature-back` (đã thay bằng `src/components/Nav.tsx`).
  - `src/app/(main)/cart/page.tsx`: Xóa file khung tĩnh 25 dòng của `feature-back`, giữ trang `src/app/(main)/cart/page.jsx` hoàn chỉnh (cập nhật đường dẫn import `../../../components/CartContext`) để tránh trùng route `/cart`.
  - `src/lib/prisma.ts`: Giữ `export const prisma` của `feature-back` và bổ sung lại `export default prisma;` để tương thích cả code cũ (`admin`, `cart`, `payments`, `nextauth`) lẫn code mới.
  - `src/app/layout.tsx`: Bọc `{children}` bằng `<Providers><CartProvider>{children}</CartProvider></Providers>` để `useCart()` hoạt động toàn ứng dụng.
  - `src/middleware.ts`: Tạm bỏ `"/cart/:path*"` khỏi `config.matcher` (kèm comment `shortcut:`) để khách chưa đăng nhập vẫn xem được `/cart` cookie và nhận redirect từ MoMo Sandbox.
  - `src/lib/validators/order.validator.ts`: Đổi `"PAYPAL"` thành `"MOMO"` trong `paymentMethodSchema`.
  - `src/components/CartContext.jsx`: Bỏ lưu tạm bằng `localStorage`, đồng bộ toàn bộ thao tác (`refreshCart`, `addToCart`, `updateQuantity`, `removeItem`, `clearCart`) qua API `/api/cart`.
  - `src/app/globals.css`: Gộp CSS reset mới của `feature-back` với phần `.admin-*` / `.cart-*`, đồng thời thêm `.page-title` và căn giữa khung `.admin-container` / `.cart-container`.
  - `prisma/schema.prisma`: Gộp model `User.passwordHash`, `Voucher`, snapshot `OrderItem`, xóa `Product.orderItems` dư và giữ `PaymentMethod.MOMO`.
  - `package.json` & `package-lock.json`: Bổ sung `bcryptjs` và cập nhật `next@16.4.6` (`npm install`).
  - `API_SPECIFICATION.md`: Nâng lên `v1.1`, cập nhật enum `paymentMethod` (`"COD"`, `"VIETQR"`, `"MOMO"`) và thay thế Phần V từ PayPal sang đặc tả 5 endpoint cho **VietQR & MoMo** (`/payments/vietqr/generate`, `/payments/vietqr/confirm`, `/payments/momo/create`, `/payments/momo/ipn`, `/payments/momo/verify`).

---

## 2. Chi tiết API đã triển khai

Tất cả API trả về envelope JSON thống nhất `{ success, message, data }` (khi thành công) hoặc `{ success: false, error, code }` (khi lỗi):

| Method | Endpoint | Chức năng | Mã trạng thái |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | Lấy danh sách sản phẩm trong giỏ, `totalQuantity`, `totalAmount` | `200`, `500` |
| `DELETE` | `/api/cart` | Xóa toàn bộ giỏ hàng | `200`, `500` |
| `POST` | `/api/cart/items` | Thêm sản phẩm (`productId` hoặc `variantId`, `quantity`), cộng dồn nếu đã có và kiểm tra tồn kho | `201`, `400`, `404`, `500` |
| `PUT` | `/api/cart/items/[id]` | Cập nhật số lượng của 1 sản phẩm theo `id`, kiểm tra tồn kho | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/cart/items/[id]` | Xóa 1 sản phẩm khỏi giỏ theo `id` | `200`, `404`, `500` |
| `POST` | `/api/payments/vietqr/generate` | Tạo URL ảnh VietQR và thông tin chuyển khoản theo `orderId` hoặc giỏ hàng hiện tại | `200`, `400`, `404`, `500` |
| `POST` | `/api/payments/vietqr/confirm` | Xác nhận thanh toán VietQR -> `PAID` (yêu cầu session Admin hoặc `x-webhook-secret`) | `200`, `400`, `401`, `404`, `500` |
| `POST` | `/api/payments/momo/create` | Ký `HMAC-SHA256` và khởi tạo giao dịch MoMo Sandbox v2 (`payUrl`, `qrCodeUrl`, `deeplink`) | `200`, `400`, `404`, `502` |
| `POST` | `/api/payments/momo/ipn` | Webhook IPN từ MoMo, kiểm tra chữ ký bằng `timingSafeEqual` và cập nhật đơn `PAID` | `200`, `400`, `500` |
| `GET` | `/api/payments/momo/verify` | Kiểm tra chữ ký query params khi MoMo redirect về, cập nhật đơn `PAID` hoặc xóa giỏ cookie | `200`, `400`, `500` |

---

## 3. Giao diện UI Giỏ hàng (`/cart`)

- Hiển thị trạng thái đang tải (`loading`).
- Khi giỏ trống: hiển thị thông báo và nút `← Tiếp tục mua sắm` quay về `/`.
- Khi có sản phẩm:
  - Header hiển thị tổng số lượng sản phẩm và nút `Xóa tất cả` (có hộp thoại xác nhận `window.confirm`).
  - Bảng sản phẩm: ảnh, tên sản phẩm, số lượng tồn kho, đơn giá (VNĐ), nút tăng/giảm số lượng (`+`/`-`, vô hiệu hóa `-` khi số lượng `<= 1`), thành tiền, nút `Xóa` từng món.
  - Khung tổng kết bên dưới: tổng số lượng, tổng thanh toán (VNĐ), link quay lại trang chủ, nút **Thanh toán VietQR** và nút **Thanh toán MoMo**.
  - Khi bấm **Thanh toán VietQR**: hiển thị khung mã QR ảnh `vietqr.io`, ngân hàng, số tài khoản, tên tài khoản, số tiền và nội dung chuyển khoản (tự ẩn khi sửa giỏ hàng để tránh sai số tiền).
  - Khi bấm **Thanh toán MoMo**: chuyển hướng sang MoMo Sandbox; khi MoMo redirect về `/cart?partnerCode=...&signature=...`, trang tự gọi `GET /api/payments/momo/verify`, xóa query params trên URL, hiển thị thông báo thành công/lỗi và làm mới giỏ hàng (`refreshCart()`).
  - Tự động hiển thị thông báo lỗi từ server nếu tăng vượt quá tồn kho hoặc khởi tạo thanh toán thất bại.

---

## 4. Kết quả kiểm thử sau khi gộp `feature-back` (đã chạy trên máy)

- `node --check` cho toàn bộ 4 file JS giỏ hàng và 6 file JS thanh toán (`src/lib/cart.js`, `src/lib/payment.js`, 3 route `/api/cart/...`, 5 route `/api/payments/...`): **Pass (exit code 0)**.
- `npm install` (cài thêm `bcryptjs` và đồng bộ `next@16.4.6`): **Pass (exit code 0)**.
- Khởi động lại server `npm run dev` (`Next.js 16.4.6 Turbopack` trên `http://localhost:3000`) và chạy kiểm thử tích hợp:
  - `node --env-file=.env tests/cart-api.test.mjs`: **Pass (`ALL CART API & UI CHECKS PASSED`)**.
  - `node --env-file=.env tests/payment-api.test.mjs`: **Pass (`ALL VIETQR & MOMO PAYMENT API CHECKS PASSED`)** — gồm gọi thật MoMo Sandbox v2 (`test-payment.momo.vn`) và cập nhật trạng thái đơn tạm `PAID` trong MySQL.
  - Kiểm tra HTTP trạng thái các trang chính: `/` (`200`), `/login` (`200`), `/admin/login` (`200`), `/cart` (`200`).

---

## 5. Lưu ý & Rủi ro (Shortcut)

- **Lưu giỏ hàng bằng cookie `httpOnly` (`ao_cart`):** Do DB MySQL hiện tại trên nhánh `main` chưa migrate các bảng `carts`, `cart_items`, `product_variants` và chưa cấu hình xong User Auth, giỏ hàng tạm thời lưu danh sách `[{ productId, quantity }]` trong cookie `ao_cart` (đã gắn comment `shortcut:` trong `src/lib/cart.js`). Giá và tồn kho luôn được truy vấn lại từ MySQL phía server.
- **Fallback key MoMo Sandbox & thông tin ngân hàng VietQR:** `src/lib/payment.js` dùng thông tin ngân hàng placeholder và bộ key MoMo Sandbox công khai (`MOMOBKUN20180529`) làm mặc định khi chưa khai báo env vars (đã gắn `shortcut:`). Cần cấu hình key thật và `VIETQR_WEBHOOK_SECRET` trong `.env` trước khi đưa lên production.
- **Chưa lưu vào bảng `payments` & chưa push schema mới lên `ao_db`:** Chưa chạy `npx prisma db push` / `npx prisma generate` cho schema vừa gộp từ `feature-back` (`User.passwordHash`, `Voucher`, `ProductVariant`, `Cart`, `Payment`), nên hiện tại các API `/api/cart`, `/api/payments`, `/api/admin` hoạt động ổn định với 7 bảng cũ trong `ao_db`; các API mới của `feature-back` (`/api/auth/*`, `/api/products`, `/api/orders`, `/api/voucher/*`) sẽ cần chạy `npx prisma db push && npx prisma generate` (lưu ý khi chuyển sang `ProductVariant`, cần cập nhật lại bảng `products` không còn cột `stockQuantity` cho trang `/admin` và `/api/cart`).
- **Tạm mở `/cart` trong `src/middleware.ts`:** Đã bỏ `"/cart/:path*"` khỏi `config.matcher` (kèm `shortcut:`) để khách chưa đăng nhập vẫn xem được giỏ cookie và nhận redirect từ MoMo Sandbox.
- **Hướng nâng cấp:** Sau khi chạy `npx prisma db push && npx prisma generate` và cấu hình `JWT_SECRET` trong `.env`, nâng cấp `src/lib/cart.js` sang đọc/ghi bảng `Cart`/`CartItem` và `src/lib/payment.js` sang ghi lịch sử giao dịch vào bảng `Payment`.
