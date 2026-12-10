import { prisma } from "@/lib/prisma";
import { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { CreateOrderInput } from "@/lib/validators/order.validator";
import {
  applyVoucher,
  incrementVoucherUsage,
  decrementVoucherUsage,
} from "@/services/voucher.service";

export class OrderError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
  ) {
    super(message);
    this.name = "OrderError";
  }
}

// Kiểm tra sản phẩm có đang trong thời gian SALE không
function isProductOnSale(product: {
  salePercent: Prisma.Decimal | number | null;
  saleStartAt: Date | null;
  saleEndAt: Date | null;
}) {
  const now = new Date();
  const salePercent = Number(product.salePercent ?? 0);

  return (
    salePercent > 0 &&
    salePercent <= 100 &&
    (!product.saleStartAt || product.saleStartAt <= now) &&
    (!product.saleEndAt || product.saleEndAt >= now)
  );
}

// Tính giá bán thực tế sau khi áp dụng SALE
function calculateOrderPrice(
  originalPrice: Prisma.Decimal,
  salePercent: number,
  isSale: boolean,
) {
  if (!isSale) {
    return originalPrice;
  }

  const discountedPrice = Math.round(
    originalPrice.toNumber() * (1 - salePercent / 100),
  );

  return new Prisma.Decimal(discountedPrice);
}

// Chuẩn hóa thông tin địa chỉ khách nhập.
function normalizeShippingAddress(
  address: CreateOrderInput["shippingAddress"],
) {
  if (!address) {
    throw new OrderError("Vui lòng cung cấp địa chỉ giao hàng.");
  }

  const result = {
    recipient: address.recipient?.trim(),
    phone: address.phone?.trim(),
    province: address.province?.trim(),
    district: address.district?.trim(),
    ward: address.ward?.trim(),
    street: address.street?.trim(),
  };

  if (
    !result.recipient ||
    !result.phone ||
    !result.province ||
    !result.district ||
    !result.ward ||
    !result.street
  ) {
    throw new OrderError("Vui lòng nhập đầy đủ thông tin giao hàng.");
  }

  if (result.recipient.length > 100) {
    throw new OrderError("Tên người nhận quá dài.");
  }

  if (!/^[0-9+()\-\s]{9,20}$/.test(result.phone)) {
    throw new OrderError("Số điện thoại không hợp lệ.");
  }

  return result;
}

// Tạo đơn hàng.
export async function createOrder(userId: string, input: CreateOrderInput) {
  // Gộp các dòng sản phẩm có cùng variantId
  const quantities = new Map<string, number>();

  for (const item of input.items) {
    const variantId = item.variantId.trim();

    const totalQuantity = (quantities.get(variantId) ?? 0) + item.quantity;

    if (totalQuantity > 100) {
      throw new OrderError("Số lượng một biến thể không được vượt quá 100.");
    }

    quantities.set(variantId, totalQuantity);
  }

  // Thực hiện tạo đơn hàng trong transaction
  return await prisma.$transaction(
    async (tx) => {
      let addressId: string | null = null;

      let shipping: {
        recipient: string;
        phone: string;
        province: string;
        district: string;
        ward: string;
        street: string;
      };

      // Kiểm tra địa chỉ giao hàng
      if (input.addressId) {
        const address = await tx.address.findFirst({
          where: {
            id: input.addressId,
            userId,
          },
        });

        if (!address) {
          throw new OrderError("Không tìm thấy địa chỉ giao hàng.", 404);
        }

        addressId = address.id;

        shipping = {
          recipient: address.recipient,
          phone: address.phone,
          province: address.province,
          district: address.district,
          ward: address.ward,
          street: address.street,
        };
      } else {
        shipping = normalizeShippingAddress(input.shippingAddress);
      }

      // Lấy danh sách biến thể sản phẩm
      const variantIds = [...quantities.keys()];

      const variants = await tx.productVariant.findMany({
        where: {
          id: {
            in: variantIds,
          },
        },
        include: {
          product: true,
        },
      });

      if (variants.length !== variantIds.length) {
        throw new OrderError(
          "Một hoặc nhiều biến thể sản phẩm không tồn tại.",
          404,
        );
      }

      const variantMap = new Map(
        variants.map((variant) => [variant.id, variant]),
      );

      let subtotal = new Prisma.Decimal(0);

      const orderItems: Array<{
        variantId: string;
        quantity: number;
        priceAtTime: Prisma.Decimal;
        productName: string;
        variantInfo: string;
        imageUrl: string | null;
      }> = [];

      // Kiểm tra tồn kho và tính tiền
      for (const [variantId, quantity] of quantities) {
        const variant = variantMap.get(variantId);

        if (!variant) {
          throw new OrderError("Không tìm thấy biến thể sản phẩm.", 404);
        }

        if (variant.stockQuantity < quantity) {
          throw new OrderError(
            `Sản phẩm ${variant.product.name}, size ${variant.size}, màu ${variant.color} không đủ tồn kho.`,
            409,
          );
        }

        // Giá gốc của variant
        // Nếu variant không có giá riêng thì lấy giá Product
        const originalPrice = variant.price ?? variant.product.price;

        if (originalPrice.lessThan(0)) {
          throw new OrderError("Giá sản phẩm không hợp lệ.", 500);
        }

        // Kiểm tra sản phẩm có đang SALE không
        const isSale = isProductOnSale({
          salePercent: variant.product.salePercent,
          saleStartAt: variant.product.saleStartAt,
          saleEndAt: variant.product.saleEndAt,
        });

        const salePercent = isSale ? Number(variant.product.salePercent) : 0;

        // Tính giá sau khi giảm
        const priceAtTime = calculateOrderPrice(
          originalPrice,
          salePercent,
          isSale,
        );

        // Tính tổng tiền theo giá SALE
        subtotal = subtotal.add(priceAtTime.mul(quantity));

        // Lưu giá tại thời điểm đặt hàng
        orderItems.push({
          variantId,
          quantity,
          priceAtTime,
          productName: variant.product.name,
          variantInfo: `Size: ${variant.size}; Màu: ${variant.color}`,
          imageUrl: variant.product.imageUrl,
        });
      }

      // Tính tổng tiền đơn hàng và áp dụng voucher nếu có
      const shippingFee = new Prisma.Decimal(0);
      let discountAmount = new Prisma.Decimal(0);
      let appliedVoucherId: string | null = null;

      if (input.voucherCode) {
        // Kiểm tra điều kiện voucher dựa trên tiền hàng (subtotal) và userId
        const voucherResult = await applyVoucher(
          input.voucherCode,
          subtotal.toNumber(),
          userId,
        );

        discountAmount = new Prisma.Decimal(voucherResult.discountAmount);
        appliedVoucherId = voucherResult.voucherId;

        // Tăng lượt sử dụng voucher an toàn trong cùng transaction
        const voucherInfo = await tx.voucher.findUnique({
          where: { id: appliedVoucherId },
          select: { usageLimit: true },
        });

        await incrementVoucherUsage(
          tx,
          appliedVoucherId,
          voucherInfo?.usageLimit ?? null,
        );
      }

      // Đảm bảo tổng tiền thanh toán không bị âm
      const rawTotal = subtotal.add(shippingFee).sub(discountAmount);
      const totalAmount = rawTotal.lessThan(0)
        ? new Prisma.Decimal(0)
        : rawTotal;

      // Trừ số lượng tồn kho
      for (const item of orderItems) {
        const updated = await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            stockQuantity: {
              gte: item.quantity,
            },
          },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });

        if (updated.count !== 1) {
          throw new OrderError(
            `Biến thể ${item.variantInfo} vừa hết hàng hoặc không đủ số lượng.`,
            409,
          );
        }
      }

      // Tạo đơn hàng
      const order = await tx.order.create({
        data: {
          userId,
          voucherId: appliedVoucherId,
          totalAmount,
          shippingFee,
          discountAmount,
          status: OrderStatus.PENDING,
          paymentMethod: input.paymentMethod,

          addressId,
          recipientName: shipping.recipient,
          recipientPhone: shipping.phone,

          shippingAddress: [
            shipping.street,
            shipping.ward,
            shipping.district,
            shipping.province,
          ].join(", "),

          // Tạo các sản phẩm trong đơn hàng
          orderItems: {
            create: orderItems.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              priceAtTime: item.priceAtTime,
              productName: item.productName,
              variantInfo: item.variantInfo,
              imageUrl: item.imageUrl,
            })),
          },

          // Tạo thông tin thanh toán
          payments: {
            create: {
              amount: totalAmount,
              method: input.paymentMethod,
              status: PaymentStatus.PENDING,
            },
          },
        },

        include: {
          orderItems: true,
          payments: true,
        },
      });

      // Chỉ cập nhật giỏ hàng khi đặt hàng từ giỏ hàng.
      // Mua ngay không được làm thay đổi giỏ hàng hiện tại.
      if (input.source !== "BUY_NOW") {
        const cart = await tx.cart.findUnique({
          where: { userId },
          select: { id: true },
        });

        if (cart) {
          for (const [variantId, orderedQuantity] of quantities) {
            const cartItem = await tx.cartItem.findFirst({
              where: {
                cartId: cart.id,
                variantId,
              },
            });

            if (!cartItem) continue;

            const remainingQuantity = cartItem.quantity - orderedQuantity;

            if (remainingQuantity <= 0) {
              await tx.cartItem.delete({
                where: { id: cartItem.id },
              });
            } else {
              await tx.cartItem.update({
                where: { id: cartItem.id },
                data: {
                  quantity: remainingQuantity,
                },
              });
            }
          }
        }
      }

      return order;
    },
    {
      maxWait: 5000,
      timeout: 10000,
    },
  );
}

// Lịch sử đơn hàng của một khách hàng.
export async function getMyOrders(userId: string, page = 1, limit = 10) {
  // Điều kiện lấy đơn hàng của người dùng hiện tại
  const where: Prisma.OrderWhereInput = {
    userId,
  };

  // Lấy danh sách đơn hàng và tổng số đơn
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,

      // Sắp xếp đơn hàng mới nhất trước
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],

      // Phân trang
      skip: (page - 1) * limit,
      take: limit,

      select: {
        id: true,
        totalAmount: true,
        shippingFee: true,
        discountAmount: true,
        status: true,
        paymentMethod: true,
        recipientName: true,
        createdAt: true,
        updatedAt: true,

        orderItems: {
          select: {
            id: true,
            quantity: true,
            priceAtTime: true,
            productName: true,
            variantInfo: true,
            imageUrl: true,
          },
        },
      },
    }),

    // Đếm tổng số đơn hàng của người dùng
    prisma.order.count({
      where,
    }),
  ]);

  // Tính tổng số trang
  const totalPages = Math.ceil(total / limit);

  // Trả kết quả
  return {
    data: orders,

    pagination: {
      page,
      limit,
      total,
      totalPages,

      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

// Chi tiết đơn hàng, bắt buộc đúng chủ sở hữu.
export async function getMyOrderById(userId: string, orderId: string) {
  // Tìm đơn hàng thuộc về người dùng hiện tại
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId,
    },

    include: {
      // Thông tin các sản phẩm trong đơn hàng
      orderItems: true,

      // Thông tin thanh toán
      payments: {
        select: {
          id: true,
          amount: true,
          method: true,
          status: true,
          transactionId: true,
          paidAt: true,
          createdAt: true,
        },
      },

      // Địa chỉ giao hàng đã lưu (nếu có)
      address: true,
    },
  });

  // Kiểm tra đơn hàng có tồn tại không
  if (!order) {
    throw new OrderError("Không tìm thấy đơn hàng.", 404);
  }

  // Trả về chi tiết đơn hàng
  return order;
}

export async function cancelOrder(userId: string, orderId: string) {
  return await prisma.$transaction(async (tx) => {
    // Tìm đơn hàng thuộc về userId này
    const order = await tx.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        orderItems: true,
      },
    });

    if (!order) {
      throw new OrderError("Không tìm thấy đơn hàng.", 404);
    }

    // Chỉ cho phép hủy khi đơn đang ở trạng thái chờ xử lý (PENDING)
    if (order.status !== OrderStatus.PENDING) {
      throw new OrderError(
        "Chỉ có thể hủy đơn hàng đang ở trạng thái chờ xác nhận.",
        400,
      );
    }

    // Cập nhật trạng thái đơn sang CANCELLED (chống bấm hủy 2 lần cùng lúc)
    const updatedOrder = await tx.order.updateMany({
      where: {
        id: order.id,
        status: OrderStatus.PENDING,
      },
      data: {
        status: OrderStatus.CANCELLED,
      },
    });

    if (updatedOrder.count !== 1) {
      throw new OrderError("Đơn hàng đã được hủy trước đó.", 409);
    }

    // Cập nhật các giao dịch chưa thanh toán thành FAILED
    await tx.payment.updateMany({
      where: {
        orderId: order.id,
        status: PaymentStatus.PENDING,
      },
      data: {
        status: PaymentStatus.FAILED,
      },
    });

    // Hoàn lại số lượng tồn kho cho từng biến thể sản phẩm
    for (const item of order.orderItems) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: {
          stockQuantity: { increment: item.quantity },
        },
      });
    }

    // Hoàn lại 1 lượt sử dụng voucher nếu đơn hàng có áp dụng mã
    if (order.voucherId) {
      await decrementVoucherUsage(tx, order.voucherId);
    }

    return { message: "Hủy đơn hàng thành công." };
  });
}
