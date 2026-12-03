import { NextRequest, NextResponse } from "next/server";
import { getMyOrderById, OrderError } from "@/services/order.service";
import { ZodError } from "zod";
import { orderIdSchema } from "@/lib/validators/order.validator";
import { getCurrentUserId } from "@/lib/session";
import { getAuthUserId } from "@/lib/get-auth-user";

// xem chi tiết đơn hàng
type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const userId = await getCurrentUserId();

    const params = await context.params;

    const validatedParams = orderIdSchema.parse({
      id: params.id,
    });

    const order = await getMyOrderById(userId, validatedParams.id);

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "ID đơn hàng không hợp lệ.",
          errors: error.issues,
        },
        { status: 400 },
      );
    }

    const status = error instanceof OrderError ? error.statusCode : 500;

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof OrderError
            ? error.message
            : "Lỗi máy chủ khi lấy chi tiết đơn hàng.",
      },
      { status },
    );
  }
}
