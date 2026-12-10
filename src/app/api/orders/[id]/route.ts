import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import {
  cancelOrder,
  getMyOrderById,
  OrderError,
} from "@/services/order.service";

import { orderIdSchema } from "@/lib/validators/order.validator";
import { getAuthUserId } from "@/lib/get-auth-user";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET: Xem chi tiết đơn hàng
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập.",
        },
        { status: 401 },
      );
    }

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

// PATCH: Hủy đơn hàng
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập.",
        },
        { status: 401 },
      );
    }

    const params = await context.params;
    const { id } = orderIdSchema.parse(params);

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
            : "Lỗi máy chủ khi hủy đơn hàng.",
      },
      { status },
    );
  }
}
