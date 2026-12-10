import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class VoucherError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
  ) {
    super(message);
    this.name = "VoucherError";
  }
}

// Kiểm tra và tính số tiền giảm của voucher
function calculateDiscount(
  voucher: {
    discountType: string;
    discountValue: Prisma.Decimal;
    maxDiscountAmount: Prisma.Decimal | null;
  },
  orderTotal: number,
) {
  const discountValue = Number(voucher.discountValue);
  let discountAmount = 0;

  if (voucher.discountType === "FIXED") {
    discountAmount = discountValue;
  } else if (voucher.discountType === "PERCENTAGE") {
    discountAmount = (orderTotal * discountValue) / 100;

    if (voucher.maxDiscountAmount !== null) {
      discountAmount = Math.min(
        discountAmount,
        Number(voucher.maxDiscountAmount),
      );
    }
  }

  // Không cho phép giảm vượt quá giá trị đơn hàng
  discountAmount = Math.min(discountAmount, orderTotal);

  // Làm tròn 2 chữ số thập phân
  discountAmount = Math.round(discountAmount * 100) / 100;

  return {
    discountValue,
    discountAmount,
    finalTotal: orderTotal - discountAmount,
  };
}

// Kiểm tra voucher đã được người dùng sử dụng chưa
async function hasUserUsedVoucher(userId: string, voucherId: string) {
  const usedOrder = await prisma.order.findFirst({
    where: {
      userId,
      voucherId,
      status: {
        not: "CANCELLED",
      },
    },
    select: {
      id: true,
    },
  });

  return Boolean(usedOrder);
}

// Kiểm tra và áp dụng voucher cho một đơn hàng
export async function applyVoucher(
  code: string,
  orderTotal: number,
  userId?: string,
) {
  const normalizeCode = code.trim().toUpperCase();
  const now = new Date();

  if (!normalizeCode) {
    throw new VoucherError("Vui lòng nhập mã giảm giá.", 400);
  }

  if (!Number.isFinite(orderTotal) || orderTotal < 0) {
    throw new VoucherError("Giá trị đơn hàng không hợp lệ.", 400);
  }

  // Tìm voucher trong database
  const voucher = await prisma.voucher.findUnique({
    where: {
      code: normalizeCode,
    },
  });

  if (!voucher) {
    throw new VoucherError("Mã giảm giá không tồn tại.", 404);
  }

  // Kiểm tra trạng thái
  if (!voucher.isActive) {
    throw new VoucherError("Mã giảm giá này không hoạt động.", 400);
  }

  // Kiểm tra thời hạn
  if (voucher.startDate && now < voucher.startDate) {
    throw new VoucherError("Mã giảm giá này chưa đến thời gian sử dụng.", 400);
  }

  if (voucher.endDate && now > voucher.endDate) {
    throw new VoucherError("Mã giảm giá này đã hết hạn sử dụng.", 400);
  }

  // Kiểm tra lượt sử dụng
  if (voucher.usageLimit !== null && voucher.usedCount >= voucher.usageLimit) {
    throw new VoucherError("Mã giảm giá đã hết lượt sử dụng.", 400);
  }

  // Kiểm tra người dùng đã sử dụng voucher chưa
  if (userId) {
    const hasUsed = await hasUserUsedVoucher(userId, voucher.id);

    if (hasUsed) {
      throw new VoucherError("Bạn đã sử dụng mã giảm giá này rồi.", 400);
    }
  }

  // Kiểm tra giá trị đơn hàng tối thiểu
  const minOrderValue = Number(voucher.minOrderValue ?? 0);

  if (orderTotal < minOrderValue) {
    throw new VoucherError(
      `Đơn hàng cần đạt tối thiểu ${minOrderValue.toLocaleString("vi-VN")}đ để sử dụng mã này.`,
      400,
    );
  }

  // Tính số tiền giảm
  const discount = calculateDiscount(voucher, orderTotal);

  return {
    voucherId: voucher.id,
    code: voucher.code,
    discountType: voucher.discountType,
    discountValue: discount.discountValue,
    discountAmount: discount.discountAmount,
    finalTotal: discount.finalTotal,
    message: "Áp dụng mã giảm thành công!",
  };
}

// Tăng lượt sử dụng voucher an toàn trong transaction
export async function incrementVoucherUsage(
  tx: Prisma.TransactionClient,
  voucherId: string,
  usageLimit: number | null,
) {
  const updateResult = await tx.voucher.updateMany({
    where: {
      id: voucherId,
      isActive: true,
      ...(usageLimit !== null
        ? {
            usedCount: {
              lt: usageLimit,
            },
          }
        : {}),
    },
    data: {
      usedCount: {
        increment: 1,
      },
    },
  });

  if (updateResult.count === 0) {
    throw new VoucherError(
      "Mã giảm giá vừa hết lượt sử dụng, vui lòng thử mã khác.",
      400,
    );
  }
}

// Hoàn lại lượt sử dụng voucher khi hủy đơn hàng
export async function decrementVoucherUsage(
  tx: Prisma.TransactionClient,
  voucherId: string,
) {
  await tx.voucher.updateMany({
    where: {
      id: voucherId,
      usedCount: {
        gt: 0,
      },
    },
    data: {
      usedCount: {
        decrement: 1,
      },
    },
  });
}

// Lấy danh sách voucher để khách hàng lựa chọn
export async function getAvailableVouchers(userId: string, orderTotal: number) {
  const now = new Date();

  if (!Number.isFinite(orderTotal) || orderTotal < 0) {
    throw new VoucherError("Giá trị đơn hàng không hợp lệ.", 400);
  }

  // Lấy voucher đang hoạt động và còn thời hạn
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
  });

  // Lấy các đơn hàng đã sử dụng voucher của người dùng
  const usedOrders = await prisma.order.findMany({
    where: {
      userId,
      voucherId: {
        not: null,
      },
      status: {
        not: "CANCELLED",
      },
    },
    select: {
      voucherId: true,
    },
  });

  const usedVoucherIds = new Set(usedOrders.map((order) => order.voucherId));

  // Lọc voucher còn lượt sử dụng
  const availableVouchers = vouchers.filter((voucher) => {
    return (
      voucher.usageLimit === null || voucher.usedCount < voucher.usageLimit
    );
  });

  // Tính toán thông tin voucher
  return availableVouchers.map((voucher) => {
    const minOrderValue = Number(voucher.minOrderValue ?? 0);

    const discount = calculateDiscount(voucher, orderTotal);

    let isEligible = true;
    let reason: string | null = null;

    // Kiểm tra người dùng đã sử dụng
    if (usedVoucherIds.has(voucher.id)) {
      isEligible = false;
      reason = "Bạn đã sử dụng voucher này rồi.";
    }
    // Kiểm tra giá trị đơn hàng tối thiểu
    else if (orderTotal < minOrderValue) {
      isEligible = false;
      reason = `Đơn hàng tối thiểu ${minOrderValue.toLocaleString("vi-VN")}đ.`;
    }

    return {
      id: voucher.id,
      code: voucher.code,
      discountType: voucher.discountType,
      discountValue: discount.discountValue,
      maxDiscountAmount:
        voucher.maxDiscountAmount !== null
          ? Number(voucher.maxDiscountAmount)
          : null,
      minOrderValue,
      discountAmount: discount.discountAmount,
      finalTotal: discount.finalTotal,
      isEligible,
      reason,
    };
  });
}
