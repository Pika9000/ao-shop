import { prisma } from "@/lib/prisma";
import type { GetFavoriteSchema } from "@/lib/validators/favorite.validator";

// thêm sản phảm vào danh sách yêu thích
export async function addFavorite(userId: string, productId: string) {
  // Kiểm tra sản phẩm có tồn tại trong database không
  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
    select: {
      id: true,
    },
  });

  if (!product) {
    throw new Error("Sản phẩm không tồn tại");
  }

  // Nếu đã tồn tại thì không tạo thêm bản ghi trùng
  const favorite = await prisma.favorite.upsert({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },

    update: {},

    create: {
      userId,
      productId,
    },
  });

  return favorite;
}

// xóa sản phẩm khỏi danh sách yêu thích
export async function removeFavorite(userId: string, productId: string) {
  const result = await prisma.favorite.deleteMany({
    where: {
      userId,
      productId,
    },
  });

  // result.count = số bản ghi đã xóa
  return {
    success: true,
    deleted: result.count > 0,
  };
}

// lấy danh sách yêu thích của người dùng
export async function getFavorites(
  userId: string,
  pagination: GetFavoriteSchema,
) {
  const { page, limit } = pagination;

  // Tính vị trí bắt đầu lấy dữ liệu
  const skip = (page - 1) * limit;

  // Lấy danh sách yêu thích và tổng số bản ghi
  const [favorites, total] = await Promise.all([
    prisma.favorite.findMany({
      where: {
        userId,
      },

      include: {
        product: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },

            variants: {
              select: {
                id: true,
                size: true,
                color: true,
                sku: true,
                stockQuantity: true,
                price: true,
              },
            },
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },

      skip,
      take: limit,
    }),

    prisma.favorite.count({
      where: {
        userId,
      },
    }),
  ]);

  // Trả về danh sách và thông tin phân trang
  return {
    favorites,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Kiểm tra sản phẩm đã được người dùng yêu thích chưa
export async function checkFavorite(userId: string, productId: string) {
  const favorite = await prisma.favorite.findUnique({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },

    select: {
      id: true,
    },
  });

  return {
    isFavorite: favorite !== null,
  };
}

export async function checkFavoriteProducts(
  userId: string,
  productIds: string[],
): Promise<string[]> {
  const favorites = await prisma.favorite.findMany({
    where: {
      userId,
      productId: {
        in: productIds,
      },
    },
    select: {
      productId: true, // Chỉ lấy đúng cột productId để tối ưu tốc độ
    },
  });

  return favorites.map((item) => item.productId);
}
