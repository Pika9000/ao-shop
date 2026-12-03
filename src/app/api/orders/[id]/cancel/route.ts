
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { cancelOrder, OrderError } from "@/services/order.service";
import { orderIdSchema } from "@/lib/validators/order.validator";
import { getAuthUserId } from "@/lib/get-auth-user";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Lấy userId từ NextAuth session
    const userId = await getAuthUserId();

    // Bắt buộc đăng nhập
    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập.",
        },
        { status: 401 },
      );
    }

    // Lấy và kiểm tra ID đơn hàng
    const resolvedParams = await params;
    const { id } = orderIdSchema.parse(resolvedParams);

    // Hủy đơn hàng của chính người dùng hiện tại
    const result = await cancelOrder(userId, id);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "ID đơn hàng không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const status =
      error instanceof OrderError ? error.statusCode : 500;

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof OrderError
            ? error.message
            : "Lỗi máy chủ khi hủy đơn hàng.",
      },
      { status },
    );
  }
}
