import { NextRequest, NextResponse } from "next/server";
import { getAuthUserId } from "@/lib/get-auth-user";
import { removeFavoriteSchema } from "@/lib/validators/favorite.validator";
import { removeFavorite } from "@/services/favorite.service";

type RouteContext = {
  params: Promise<{
    productId: string;
  }>;
};

// DELETE: Xóa sản phẩm khỏi danh sách yêu thích
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    // Kiểm tra đăng nhập
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { message: "Bạn cần đăng nhập để sử dụng chức năng này" },
        { status: 401 },
      );
    }

    // Lấy productId từ URL
    const { productId } = await params;

    // Kiểm tra productId
    const validatedData = removeFavoriteSchema.parse({ productId });

    // Gọi service xóa sản phẩm
    const result = await removeFavorite(userId, validatedData.productId);

    return NextResponse.json(
      {
        message: result.deleted
          ? "Đã xóa sản phẩm khỏi yêu thích"
          : "Sản phẩm không có trong danh sách yêu thích",
        data: result,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/favorites/[productId] error:", error);

    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { message: "Mã sản phẩm không hợp lệ" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { message: "Không thể xóa sản phẩm khỏi yêu thích" },
      { status: 500 },
    );
  }
}
