import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { getAuthUserId } from "@/lib/get-auth-user";
import { checkFavoriteProducts } from "@/services/favorite.service";
import { checkFavoriteSchema } from "@/lib/validators/favorite.validator";

export async function POST(request: NextRequest) {
  try {
    // Kiểm tra đăng nhập
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { message: "Bạn cần đăng nhập để sử dụng chức năng này" },
        { status: 401 },
      );
    }

    // Lấy dữ liệu frontend gửi lên (tránh crash nếu body rỗng)
    const body = await request.json().catch(() => null);

    // Validate & chuẩn hóa dữ liệu
    const { productIds, isSingle } = checkFavoriteSchema.parse(body);

    // Truy vấn database
    const favoriteProductIds = await checkFavoriteProducts(userId, productIds);

    return NextResponse.json(
      {
        message: "Kiểm tra sản phẩm yêu thích thành công",
        data: {
          favoriteProductIds,
          // Nếu check 1 cái, trả thêm biến boolean này để Frontend dùng ngay
          ...(isSingle && { isFavorite: favoriteProductIds.length > 0 }),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("POST /api/favorites/check error:", error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: error.issues[0]?.message || "Dữ liệu không hợp lệ" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { message: "Không thể kiểm tra sản phẩm yêu thích" },
      { status: 500 },
    );
  }
}
