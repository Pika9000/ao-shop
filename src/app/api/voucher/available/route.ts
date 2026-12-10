import { NextRequest, NextResponse } from "next/server";
import { getAuthUserId } from "@/lib/get-auth-user";
import { getAvailableVouchers, VoucherError } from "@/services/voucher.service";

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập để xem voucher.",
        },
        { status: 401 },
      );
    }

    const orderTotalParam = request.nextUrl.searchParams.get("orderTotal");
    const orderTotal = Number(orderTotalParam);

    if (
      orderTotalParam === null ||
      !Number.isFinite(orderTotal) ||
      orderTotal < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Giá trị đơn hàng không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const vouchers = await getAvailableVouchers(userId, orderTotal);

    return NextResponse.json({
      success: true,
      vouchers,
    });
  } catch (error) {
    console.error("GET available vouchers error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể lấy danh sách voucher.",
      },
      { status: 500 },
    );
  }
}
