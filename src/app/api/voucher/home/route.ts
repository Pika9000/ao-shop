import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();

    const vouchers = await prisma.voucher.findMany({
      where: {
        isActive: true,
        AND: [
          {
            OR: [{ startDate: null }, { startDate: { lte: now } }],
          },
          {
            OR: [{ endDate: null }, { endDate: { gte: now } }],
          },
        ],
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        code: true,
        description: true,
        discountType: true,
        discountValue: true,
        minOrderValue: true,
        usageLimit: true,
        usedCount: true,
        startDate: true,
        endDate: true,
      },
    });

    const availableVouchers = vouchers
      .filter(
        (voucher) =>
          voucher.usageLimit === null || voucher.usedCount < voucher.usageLimit,
      )
      .slice(0, 6);

    return NextResponse.json({
      success: true,
      vouchers: availableVouchers.map((voucher) => ({
        ...voucher,
        discountValue: Number(voucher.discountValue),
        minOrderValue:
          voucher.minOrderValue === null ? null : Number(voucher.minOrderValue),
      })),
    });
  } catch (error) {
    console.error("GET HOMEPAGE VOUCHERS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể lấy danh sách voucher trang chủ.",
      },
      { status: 500 },
    );
  }
}
