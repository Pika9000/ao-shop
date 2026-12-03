import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  CartError,
  removeCartItem,
  updateCartItemQuantity,
} from "@/services/cart.service";
import { updateCartItemSchema } from "@/lib/validators/cart.validator";
import { getAuthUserId } from "@/lib/get-auth-user";

// PATCH: Cập nhật số lượng sản phẩm
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> },
) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập để cập nhật giỏ hàng.",
        },
        { status: 401 },
      );
    }

    const { itemId } = await params;
    const body = await request.json();

    // Kiểm tra số lượng bằng Zod
    const { quantity } = updateCartItemSchema.parse(body);

    const updatedCart = await updateCartItemQuantity(userId, itemId, quantity);

    return NextResponse.json({
      success: true,
      message:
        quantity === 0
          ? "Đã xóa sản phẩm khỏi giỏ hàng."
          : "Cập nhật số lượng thành công.",
      data: updatedCart,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Số lượng cập nhật không hợp lệ.",
          errors: error.issues,
        },
        { status: 400 },
      );
    }

    const status = error instanceof CartError ? error.statusCode : 500;

    console.error("Lỗi cập nhật giỏ hàng:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof CartError
            ? error.message
            : "Lỗi máy chủ khi cập nhật giỏ hàng.",
      },
      { status },
    );
  }
}

// DELETE: Xóa một sản phẩm khỏi giỏ hàng
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> },
) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập để xóa sản phẩm.",
        },
        { status: 401 },
      );
    }

    const { itemId } = await params;

    const updatedCart = await removeCartItem(userId, itemId);

    return NextResponse.json({
      success: true,
      message: "Đã xóa sản phẩm khỏi giỏ hàng.",
      data: updatedCart,
    });
  } catch (error) {
    const status = error instanceof CartError ? error.statusCode : 500;

    console.error("Lỗi xóa sản phẩm khỏi giỏ hàng:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof CartError
            ? error.message
            : "Lỗi máy chủ khi xóa sản phẩm khỏi giỏ.",
      },
      { status },
    );
  }
}
