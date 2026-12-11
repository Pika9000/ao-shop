# Báo cáo nhánh `conflicts`

- **Nhánh làm việc:** `conflicts`
- **Cơ sở trước khi cập nhật:** `c98697c` (nhánh `feature/cart` đã gộp `origin/feature-back` bản `6a547a4`)
- **Nhánh vừa kéo & gộp thêm:** `origin/feature-back` (`8fd16b1` — *data test*)
- **Ngày thực hiện:** 2026-12-10
- **Mục tiêu:** Thống nhất toàn bộ phân quyền Admin theo **NextAuth session + `User.role === "ADMIN"`**, vá lỗ hổng bảo mật tại `/api/admin/voucher/[id]` & `/api/admin/voucher`, đồng bộ hoàn toàn cập nhật mới nhất từ `origin/feature-back` (`8fd16b1`), và kiểm thử tích hợp end-to-end.

---

## 1. Thống nhất quyền Admin & Vá lỗ hổng bảo mật

### Vấn đề trước khi sửa
- `origin/feature-back` (`8fd16b1`) đã chuyển toàn bộ hệ thống xác thực sang **NextAuth (`next-auth`)** và xóa `src/lib/jwt.ts` cùng cookie `auth_token`.
- Trong khi đó, cụm Admin cũ (`/admin`, `/admin/login`, `/api/admin/products*`, `/api/payments/vietqr/confirm`) lại kiểm tra cookie riêng `admin_session`, còn `/api/admin/voucher` đọc nhầm cookie `auth_token` đã bị xóa và `/api/admin/voucher/[id]` (`GET`, `PATCH`, `DELETE`) chưa kiểm tra quyền Admin.

### Giải pháp đã triển khai
- **`src/lib/admin-auth.ts`** *(thêm mới)*: Tạo helper dùng chung `getAdminAuth()` và `requireAdmin()` đọc session qua `getAuthUserId()` (NextAuth), truy vấn `prisma.user` kiểm tra `user.role === "ADMIN"`, trả `401` nếu chưa đăng nhập hoặc `403` nếu không phải `ADMIN`.
- **Truyền `role` vào NextAuth session/JWT:**
  - `src/services/auth.service.ts`: Bổ sung `role: user.role` trong kết quả `verifyLoginCredentials`.
  - `src/types/next-auth.d.ts`: Khai báo `role?: "USER" | "ADMIN"` cho `Session["user"]`, `User`, và `JWT`.
  - `src/lib/auth-options.ts`: Trả `role` từ `CredentialsProvider.authorize`, bổ sung callback `jwt` (nạp `role` từ `user` hoặc DB) và gắn `session.user.role` trong callback `session`.
- **Áp dụng đồng bộ trên toàn bộ API Admin & Payment Confirm:**
  - `src/app/api/admin/auth/route.js`: Bỏ `admin_session`/`ADMIN_USERNAME`/`ADMIN_PASSWORD`; `GET /api/admin/auth` gọi `getAdminAuth()` trả `{ authenticated, user }`.
  - `src/app/api/admin/products/route.js` (`GET`, `POST`) và `src/app/api/admin/products/[id]/route.js` (`PUT`, `DELETE`): Thay `checkAdmin()` cũ bằng `requireAdmin()`.
  - `src/app/api/admin/voucher/route.ts` (`GET`, `POST`): Xóa hàm `verifyAdmin()` bị lỗi đọc `auth_token`, thay bằng `requireAdmin()`.
  - `src/app/api/admin/voucher/[id]/route.ts` (`GET`, `PATCH`, `DELETE`): Thêm `requireAdmin()` vào đầu cả 3 handler để vá lỗ hổng truy cập trái phép.
  - `src/lib/payment.js`: Cập nhật `isVietQrConfirmAuthorized(request)` dùng `getAdminAuth()` (hoặc `x-webhook-secret` khớp `VIETQR_WEBHOOK_SECRET` qua `timingSafeEqual`).
- **Đồng bộ giao diện đăng nhập:**
  - `src/app/admin/login/page.jsx`: Dùng `signIn("credentials")` của `next-auth/react`, kiểm tra `/api/admin/auth`; nếu tài khoản thường (`USER`) đăng nhập thì tự động `signOut({ redirect: false })` và báo lỗi thiếu quyền `ADMIN`.
  - `src/app/admin/page.jsx`: Đưa về `/admin/login` khi nhận `401`/`403`; nút đăng xuất dùng `signOut({ callbackUrl: "/admin/login" })`.
  - `src/app/(auth)/login/page.tsx`: Sau `signIn("credentials")` thành công, gọi `getSession()` — nếu `role === "ADMIN"` chuyển hướng sang `/admin`, ngược lại sang `/`.

---

## 2. Gộp cập nhật `origin/feature-back` (`8fd16b1`) & Xử lý xung đột

- **Tính năng mới nhận từ `origin/feature-back`:** Bảng `Favorite` & API/UI danh sách yêu thích (`/wishlist`, `/api/favorites*`), trang chi tiết sản phẩm (`/products/[id]`), tìm kiếm (`/search`), mua ngay (`/buy-now`), giỏ hàng DB (`/cart`, `/api/cart`, `/api/cart/[itemId]`, `src/contexts/CartContext.tsx`), sale sản phẩm (`salePercent`, `saleStartAt`, `saleEndAt`, `/sale`, `/api/products/sale`), `/api/voucher/home`, `/api/voucher/available`, `Footer`, `prisma/database/seed.sql`.
- **Xử lý xung đột & dọn file trùng:**
  - `package.json` & `package-lock.json`: Đồng bộ bản `origin/feature-back` (`bootstrap@^5.3.9`, `swiper@^14.5.0`, `next@^16.4.6`, `bcryptjs@^3.0.3`) và chạy `npm install`.
  - `src/app/layout.tsx`, `src/app/(main)/layout.tsx`, `src/services/cart.service.ts`: Giữ bản mới nhất của `origin/feature-back` (`Providers` bọc `SessionProvider`, `FavoriteProvider`, `CartProvider`).
  - **Chuyển từ giỏ cookie cũ sang giỏ DB thật:** Giữ `src/app/(main)/cart/page.tsx`, `src/app/api/cart/route.ts`, `src/app/api/cart/[itemId]/route.ts`, `src/contexts/CartContext.tsx`; xóa các file giỏ cookie cũ (`src/app/(main)/cart/page.jsx`, `src/app/api/cart/route.js`, `src/app/api/cart/items/...`, `src/lib/cart.js`, `src/components/CartContext.jsx`, `tests/cart-api.test.mjs`) và `src/app/api/auth/[...nextauth]/route.js` trùng với `route.ts`.
  - **Cập nhật thanh toán VietQR/MoMo dùng giỏ DB:** `src/lib/payment.js` (`resolvePaymentOrder`) và `src/app/api/payments/momo/verify/route.js` chuyển sang dùng `getAuthUserId()` + `getMyCart(userId)` và xóa `CartItem` trong DB sau khi xác thực MoMo thành công (khi không truyền `orderId`).
  - `src/lib/validators/order.validator.ts` & `prisma/schema.prisma`: Giữ cả `COD`, `VIETQR`, `MOMO` trong `PaymentMethod` / `paymentMethodSchema`, đồng thời giữ tạm cột `Product.stockQuantity` (`// shortcut:`) song song `ProductVariant` để `/admin` và `/api/admin/products*` hoạt động bình thường.
  - `prisma/schema.prisma` → MySQL `ao_db`: Đã chạy `npx prisma validate`, `npx prisma db push`, `npx prisma generate` thành công.
- **Chuẩn bị deploy TiDB Cloud + Vercel:**
  - `package.json`: Thêm `"postinstall": "prisma generate"` vào `scripts` để Vercel tự sinh `@prisma/client` khi cài dependencies.
  - Dọn triệt để 6 file giỏ cookie cũ bị sót (`src/app/api/cart/route.js`, `src/app/api/cart/items/route.js`, `src/app/api/cart/items/[id]/route.js`, `src/app/(main)/cart/page.jsx`, `src/lib/cart.js`, `tests/cart-api.test.mjs`), giữ nguyên bộ giỏ DB (`src/app/api/cart/route.ts`, `src/app/api/cart/[itemId]/route.ts`, `src/app/(main)/cart/page.tsx`, `src/contexts/CartContext.tsx`).
- **Gộp thêm `origin/feature-back` (`cbce951`, 2026-12-11):**
  - Cập nhật UI/CSS từ `feature-back` cho trang chủ (`src/app/(main)/page.tsx`, `style.css`), giỏ hàng (`cart/page.tsx`, `cart.css`), ô nhập mã voucher tại mua ngay (`buy-now/page.tsx`, `buy-now.css`), sản phẩm/chi tiết/sale/tìm kiếm/wishlist (`products*`, `sale*`, `search`, `wishlist*`, `ProductCard*`, `ProductSection*`), thêm `<Footer />` vào `src/app/(main)/layout.tsx`, thêm thẻ favicon/manifest vào `src/app/layout.tsx`, và dọn comment trong `prisma/database/seed.sql`.
  - **Sửa lỗi nested `<html><body>`:** Gỡ cặp thẻ `<html lang="vi"><body>...</body></html>` bị lồng nhầm trong `src/app/(main)/layout.tsx` (vì root `src/app/layout.tsx` đã bọc sẵn), giữ lại `<Footer />`. Giữ nguyên `<Suspense>` bọc `BuyNowContent` trong `src/app/(main)/buy-now/page.tsx`.

---

## 3. Kết quả kiểm thử (chạy trên máy)

- `npx tsc --noEmit` & `npm run build` *(cập nhật 2026-12-11 sau khi gộp `origin/feature-back` `cbce951` và sửa nested `<html>` trong `src/app/(main)/layout.tsx`)*: **Pass (exit code 0, 39/39 trang tĩnh & API route build thành công)**.
- `npx tsc --noEmit` & `npm run build` *(trước đó 2026-12-10 sau khi sửa 2 lỗi TS + lỗi prerender của `feature-back`)*: **Pass (exit code 0, 40/40 trang tĩnh & API route build thành công)**:
  - Tạo `src/types/bootstrap.d.ts` (`declare module "bootstrap";`) để sửa 5 lỗi `TS7016` tại `src/app/(main)/buy-now/page.tsx`.
  - Xóa hàm thừa `loginUser` (gọi `createAuthToken` đã bị xóa) trong `src/services/auth.service.ts` để sửa lỗi `TS2304`.
  - Bọc `<Suspense>` quanh `BuyNowContent` trong `src/app/(main)/buy-now/page.tsx` để sửa lỗi prerender `useSearchParams()` khi `next build`.
- `node --check` cho 5 file JS đã chỉnh sửa (`src/lib/payment.js`, `src/app/api/admin/auth/route.js`, `src/app/api/admin/products/route.js`, `src/app/api/admin/products/[id]/route.js`, `src/app/api/payments/momo/verify/route.js`): **Pass (exit code 0)**.
- `node --env-file=.env tests/admin-auth.test.mjs` *(thêm mới)*: **Pass (`ALL UNIFIED ADMIN AUTH & SECURITY GUARD CHECKS PASSED`)**:
  - Khách chưa đăng nhập gọi 9 API `/api/admin/*` + `/api/payments/vietqr/confirm` → trả `401`.
  - Tài khoản `USER` thường đăng nhập NextAuth gọi 9 API `/api/admin/*` → trả `403` (và `vietqr/confirm` → `401`).
  - Tài khoản `ADMIN` đăng nhập NextAuth chạy đầy đủ CRUD `/api/admin/products*`, CRUD `/api/admin/voucher*`, và `/api/payments/vietqr/confirm` → pass `200`/`201`.
- `node --env-file=.env tests/payment-api.test.mjs` *(đã cập nhật theo NextAuth & DB Cart)*: **Pass (`ALL VIETQR & MOMO PAYMENT API CHECKS PASSED`)** — gồm gọi thật MoMo Sandbox v2 (`test-payment.momo.vn`), xác nhận chữ ký IPN/verify và xóa giỏ DB.
- Kiểm tra HTTP các route giao diện trên `http://localhost:3000`: `/` (`200`), `/login` (`200`), `/register` (`200`), `/products` (`200`), `/admin/login` (`200`), `/admin` (`200`).

---

## 4. Lưu ý & Rủi ro

- Chưa có giao diện UI quản lý **Voucher** và **Đơn hàng** trong `/admin` (hiện trang `/admin` quản lý bảng `Product` phẳng dùng cột `Product.stockQuantity` kèm `shortcut:`; phần biến thể `ProductVariant` cần bổ sung sau khi hoàn thiện dashboard Admin).
- **Nối thanh toán & dọn dẹp:** Đã xóa hoàn toàn 6 file giỏ hàng cookie cũ bị trùng route khỏi nhánh `conflicts`. Nút thanh toán **VietQR / MoMo** trên giao diện `/cart` mới (`page.tsx`) và `/buy-now` của nhóm cần nối vào `/api/payments/vietqr/generate` & `/api/payments/momo/create` nếu muốn gọi trực tiếp từ UI mới.
- Thư mục `.agents/`, `.rederive/` và `skills-lock.json` là công cụ AI cục bộ, không đưa vào commit Git.
