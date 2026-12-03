import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { addToCart, CartError, getMyCart } from "@/services/cart.service";
import { addToCartSchema } from "@/lib/validators/cart.validator";
import { getAuthUserId } from "@/lib/get-auth-user";

// GET: Lấy giỏ hàng của người dùng hiện tại
export async function GET() {
  try {
    const userId = await getAuthUserId();

    // Bắt buộc đăng nhập
    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập để xem giỏ hàng.",
        },
        { status: 401 },
      );
    }

    const cart = await getMyCart(userId);

    return NextResponse.json({
      success: true,
      data: cart,
    });
  } catch (error) {
    console.error("Lỗi lấy giỏ hàng:", error);

    const status = error instanceof CartError ? error.statusCode : 500;

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof CartError
            ? error.message
            : "Lỗi máy chủ khi lấy giỏ hàng.",
      },
      { status },
    );
  }
}

// POST: Thêm sản phẩm vào giỏ hàng
export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.",
        },
        { status: 401 },
      );
    }

    const body = await request.json();

    // Kiểm tra dữ liệu đầu vào bằng Zod
    const validatedData = addToCartSchema.parse(body);

    const updatedCart = await addToCart(userId, validatedData);

    return NextResponse.json(
      {
        success: true,
        message: "Đã thêm sản phẩm vào giỏ hàng.",
        data: updatedCart,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu thêm vào giỏ không hợp lệ.",
          errors: error.issues,
        },
        { status: 400 },
      );
    }

    const status = error instanceof CartError ? error.statusCode : 500;

    console.error("Lỗi thêm vào giỏ hàng:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof CartError
            ? error.message
            : "Lỗi máy chủ khi thêm vào giỏ hàng.",
      },
      { status },
    );
  }
}
