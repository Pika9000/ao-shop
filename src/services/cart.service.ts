import { prisma } from "@/lib/prisma";
import { AddToCartInput } from "@/lib/validators/cart.validator";

export class CartError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
  ) {
    super(message);
    this.name = "CartError";
  }
}

// Kiểm tra sản phẩm có đang trong thời gian SALE không
function isProductOnSale(product: {
  salePercent: unknown;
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

// Tính giá SALE cho một variant
function calculateCartPricing(
  originalPrice: number,
  salePercent: number,
  isSale: boolean,
) {
  const finalPrice = isSale
    ? Math.round(originalPrice * (1 - salePercent / 100))
    : originalPrice;

  return {
    originalUnitPrice: originalPrice,
    unitPrice: finalPrice,
    discountAmount: originalPrice - finalPrice,
    discountPercent: isSale ? salePercent : 0,
    isSale,
  };
}

// Lấy chi tiết giỏ hàng của User
// Tự động tạo giỏ hàng nếu chưa có
export async function getMyCart(userId: string) {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: {
          variant: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  imageUrl: true,

                  // Thông tin SALE
                  salePercent: true,
                  saleStartAt: true,
                  saleEndAt: true,
                },
              },
            },
          },
        },
      },
    },
  });

  // Nếu chưa có thì tạo giỏ hàng mới
  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    price: true,
                    imageUrl: true,
                    salePercent: true,
                    saleStartAt: true,
                    saleEndAt: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  let subtotal = 0;
  let originalSubtotal = 0;
  let totalItems = 0;

  const formattedItems = cart.items.map((item) => {
    // Giá gốc của variant, fallback về giá Product
    const originalPrice = Number(
      item.variant.price ?? item.variant.product.price,
    );

    // Kiểm tra SALE
    const product = item.variant.product;
    const isSale = isProductOnSale(product);

    const salePercent = isSale ? Number(product.salePercent) : 0;

    // Tính giá hiện tại
    const pricing = calculateCartPricing(originalPrice, salePercent, isSale);

    const lineTotal = pricing.unitPrice * item.quantity;
    const originalLineTotal = pricing.originalUnitPrice * item.quantity;

    subtotal += lineTotal;
    originalSubtotal += originalLineTotal;
    totalItems += item.quantity;

    return {
      id: item.id,
      variantId: item.variantId,
      quantity: item.quantity,

      // Giá hiện tại sau SALE
      unitPrice: pricing.unitPrice,
      lineTotal,

      // Thông tin giá gốc và giảm giá
      originalUnitPrice: pricing.originalUnitPrice,
      originalLineTotal,
      discountAmount: pricing.discountAmount * item.quantity,
      discountPercent: pricing.discountPercent,
      isSale: pricing.isSale,

      stockQuantity: item.variant.stockQuantity,
      isOutOfStock: item.variant.stockQuantity < item.quantity,

      product: {
        id: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
      },

      variant: {
        size: item.variant.size,
        color: item.variant.color,
      },
    };
  });

  return {
    id: cart.id,
    items: formattedItems,
    totalItems,

    // Tổng tiền sau khi áp dụng SALE
    subtotal,

    // Tổng tiền trước khi giảm
    originalSubtotal,

    // Tổng số tiền khách tiết kiệm
    totalSavings: originalSubtotal - subtotal,
  };
}

// Thêm biến thể sản phẩm vào giỏ
// Cộng dồn số lượng nếu đã tồn tại
export async function addToCart(userId: string, input: AddToCartInput) {
  const { variantId, quantity } = input;

  // Kiểm tra biến thể và tồn kho
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
  });

  if (!variant) {
    throw new CartError("Biến thể sản phẩm không tồn tại.", 404);
  }

  if (variant.stockQuantity <= 0) {
    throw new CartError("Sản phẩm này hiện đã hết hàng.", 400);
  }

  // Tìm hoặc tạo giỏ hàng
  let cart = await prisma.cart.findUnique({
    where: { userId },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
    });
  }

  // Kiểm tra sản phẩm đã có trong giỏ chưa
  const existingItem = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      variantId,
    },
  });

  const newQuantity = (existingItem?.quantity ?? 0) + quantity;

  if (newQuantity > variant.stockQuantity) {
    throw new CartError(
      `Chỉ còn ${variant.stockQuantity} sản phẩm trong kho (trong giỏ đã có ${existingItem?.quantity ?? 0}).`,
      400,
    );
  }

  if (newQuantity > 100) {
    throw new CartError("Số lượng tối đa cho một sản phẩm là 100.", 400);
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: newQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        variantId,
        quantity,
      },
    });
  }

  // Trả về giỏ hàng với giá SALE mới nhất
  return await getMyCart(userId);
}

// Cập nhật số lượng của một dòng trong giỏ
export async function updateCartItemQuantity(
  userId: string,
  itemId: string,
  quantity: number,
) {
  const cartItem = await prisma.cartItem.findFirst({
    where: {
      id: itemId,
      cart: { userId },
    },
    include: {
      variant: true,
    },
  });

  if (!cartItem) {
    throw new CartError("Không tìm thấy sản phẩm trong giỏ hàng.", 404);
  }

  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new CartError("Số lượng sản phẩm không hợp lệ.", 400);
  }

  // Số lượng = 0 thì xóa khỏi giỏ
  if (quantity === 0) {
    await prisma.cartItem.delete({
      where: { id: itemId },
    });

    return await getMyCart(userId);
  }

  if (quantity > 100) {
    throw new CartError("Số lượng tối đa cho một sản phẩm là 100.", 400);
  }

  // Kiểm tra tồn kho
  if (quantity > cartItem.variant.stockQuantity) {
    throw new CartError(
      `Số lượng vượt quá tồn kho (chỉ còn ${cartItem.variant.stockQuantity} sản phẩm).`,
      400,
    );
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  // Tính lại giá theo trạng thái SALE hiện tại
  return await getMyCart(userId);
}

// Xóa một sản phẩm khỏi giỏ hàng
export async function removeCartItem(userId: string, itemId: string) {
  const cartItem = await prisma.cartItem.findFirst({
    where: {
      id: itemId,
      cart: { userId },
    },
  });

  if (!cartItem) {
    throw new CartError("Không tìm thấy sản phẩm trong giỏ hàng.", 404);
  }

  await prisma.cartItem.delete({
    where: { id: itemId },
  });

  return await getMyCart(userId);
}
