import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import {
  ProductListOptions,
  SaleProductListOptions,
} from "@/lib/validators/product.validator";

export class ProductError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
  ) {
    super(message);
    this.name = "ProductError";
  }
}

// Các trường dữ liệu cần lấy
const productSelect = {
  id: true,
  name: true,
  description: true,
  price: true,

  // Thông tin SALE
  salePercent: true,
  saleStartAt: true,
  saleEndAt: true,

  imageUrl: true,
  createdAt: true,
  updatedAt: true,
  categoryId: true,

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
    orderBy: [{ size: "asc" as const }, { color: "asc" as const }],
  },
} satisfies Prisma.ProductSelect;

type ProductWithDetails = Prisma.ProductGetPayload<{
  select: typeof productSelect;
}>;

// Kiểm tra sản phẩm có đang trong thời gian SALE không
function isProductOnSale(product: ProductWithDetails) {
  const now = new Date();

  const salePercent = product.salePercent ? Number(product.salePercent) : 0;

  return (
    salePercent > 0 &&
    salePercent <= 100 &&
    (!product.saleStartAt || product.saleStartAt <= now) &&
    (!product.saleEndAt || product.saleEndAt >= now)
  );
}

// Tính giá SALE cho một mức giá gốc
function calculateSalePrice(
  originalPrice: Prisma.Decimal | number,
  salePercent: number | null,
  isSale: boolean,
) {
  const original = Number(originalPrice);

  const finalPrice =
    isSale && salePercent !== null
      ? Math.round(original * (1 - salePercent / 100))
      : original;

  return {
    originalPrice: original,
    finalPrice,
    discountAmount: original - finalPrice,
    discountPercent: isSale ? (salePercent ?? 0) : 0,
  };
}

// Bổ sung thông tin giá SALE vào sản phẩm và từng biến thể

function addSaleInfo(product: ProductWithDetails) {
  const isSale = isProductOnSale(product);

  const salePercent = isSale ? Number(product.salePercent) : null;

  // Tính giá SALE theo giá Product
  const productPricing = calculateSalePrice(product.price, salePercent, isSale);

  // Tính giá SALE riêng cho từng variant
  const variants = product.variants.map((variant) => {
    const originalPrice = variant.price ?? product.price;

    const pricing = calculateSalePrice(originalPrice, salePercent, isSale);

    return {
      ...variant,
      ...pricing,
    };
  });

  // Tìm variant có giá sau giảm thấp nhất
  const cheapestVariant =
    variants.length > 0
      ? variants.reduce((cheapest, current) =>
          current.finalPrice < cheapest.finalPrice ? current : cheapest,
        )
      : null;

  // Giá đại diện để hiển thị trên ProductCard
  const minVariantPricing = cheapestVariant
    ? {
        originalPrice: cheapestVariant.originalPrice,
        finalPrice: cheapestVariant.finalPrice,
        discountAmount: cheapestVariant.discountAmount,
        discountPercent: cheapestVariant.discountPercent,
      }
    : productPricing;

  return {
    ...product,

    isSale,
    salePercent,

    // Giá tính theo Product
    pricing: productPricing,

    // Giá của variant rẻ nhất sau giảm
    minVariantPrice: minVariantPricing.finalPrice,

    // Cả giá gốc và giá sau giảm của variant rẻ nhất
    minVariantPricing,

    // Giá SALE riêng từng variant
    variants,
  };
}

// lấy số lượng đã bán
async function getProductSoldCounts(): Promise<Map<string, number>> {
  const validOrderStatuses = [
    "PAID",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
  ] as const;

  // Bước 1: Cộng số lượng OrderItem theo từng ProductVariant.
  const soldByVariant = await prisma.orderItem.groupBy({
    by: ["variantId"],
    where: {
      order: {
        status: {
          in: [...validOrderStatuses],
        },
      },
    },
    _sum: {
      quantity: true,
    },
  });

  if (soldByVariant.length === 0) {
    return new Map();
  }

  // Bước 2: Lấy productId tương ứng với từng variantId.
  const variants = await prisma.productVariant.findMany({
    where: {
      id: {
        in: soldByVariant.map((item) => item.variantId),
      },
    },
    select: {
      id: true,
      productId: true,
    },
  });

  const variantToProduct = new Map(
    variants.map((variant) => [variant.id, variant.productId]),
  );

  // Bước 3: Cộng số lượng các variant về sản phẩm gốc.
  const productSoldCounts = new Map<string, number>();

  for (const item of soldByVariant) {
    const productId = variantToProduct.get(item.variantId);

    if (!productId) continue;

    const quantity = item._sum.quantity ?? 0;

    productSoldCounts.set(
      productId,
      (productSoldCounts.get(productId) ?? 0) + quantity,
    );
  }

  return productSoldCounts;
}

// 1. Lấy danh sách, tìm kiếm, lọc và phân trang
export async function getProducts(options: Partial<ProductListOptions> = {}) {
  const {
    page = 1,
    limit = 10,
    search,
    categoryId,
    categorySlug,
    size,
    color,
    minPrice,
    maxPrice,
    sortBy = "newest",
    inStock,
  } = options;

  // Tạo điều kiện lọc giá
  const priceFilter: Prisma.DecimalFilter = {};

  if (minPrice !== undefined) {
    priceFilter.gte = new Prisma.Decimal(minPrice);
  }

  if (maxPrice !== undefined) {
    priceFilter.lte = new Prisma.Decimal(maxPrice);
  }

  // Tạo điều kiện lọc biến thể
  const variantFilter: Prisma.ProductVariantWhereInput = {
    ...(size ? { size } : {}),
    ...(color ? { color } : {}),
    ...(inStock ? { stockQuantity: { gt: 0 } } : {}),
  };

  const where: Prisma.ProductWhereInput = {
    ...(search
      ? {
          OR: [
            {
              name: {
                contains: search,
              },
            },
            {
              description: {
                contains: search,
              },
            },
          ],
        }
      : {}),

    ...(categoryId ? { categoryId } : {}),

    ...(categorySlug
      ? {
          category: {
            is: {
              slug: categorySlug,
            },
          },
        }
      : {}),

    ...(Object.keys(priceFilter).length > 0 ? { price: priceFilter } : {}),

    ...(Object.keys(variantFilter).length > 0
      ? {
          variants: {
            some: variantFilter,
          },
        }
      : {}),
  };

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [];

  switch (sortBy) {
    case "price_asc":
      orderBy = [{ price: "asc" }, { id: "asc" }];
      break;

    case "price_desc":
      orderBy = [{ price: "desc" }, { id: "asc" }];
      break;

    case "newest":
    default:
      orderBy = [{ createdAt: "desc" }, { id: "asc" }];
      break;
  }

  const skip = (page - 1) * limit;

  // Đếm tổng số sản phẩm thỏa mãn điều kiện lọc.
  const total = await prisma.product.count({
    where,
  });

  let products: ProductWithDetails[];

  if (sortBy === "best_selling") {
    // Lấy tất cả sản phẩm phù hợp trước khi phân trang.
    const allProducts = await prisma.product.findMany({
      where,
      select: productSelect,
      orderBy: {
        createdAt: "desc",
      },
    });

    const soldCounts = await getProductSoldCounts();

    // Sắp xếp theo số lượng bán giảm dần.
    // Nếu bằng nhau, sản phẩm mới hơn được xếp trước.
    allProducts.sort((a, b) => {
      const soldA = soldCounts.get(a.id) ?? 0;
      const soldB = soldCounts.get(b.id) ?? 0;

      if (soldB !== soldA) {
        return soldB - soldA;
      }

      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    // Phân trang sau khi đã sắp xếp.
    products = allProducts.slice(skip, skip + limit);
  } else {
    let orderBy: Prisma.ProductOrderByWithRelationInput;

    switch (sortBy) {
      case "price_asc":
        orderBy = { price: "asc" };
        break;

      case "price_desc":
        orderBy = { price: "desc" };
        break;

      case "newest":
      default:
        orderBy = { createdAt: "desc" };
        break;
    }

    products = await prisma.product.findMany({
      where,
      select: productSelect,
      orderBy,
      skip,
      take: limit,
    });
  }

  return {
    data: products.map(addSaleInfo),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
}

// 2. Lấy chi tiết sản phẩm theo ID
export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    select: productSelect,
  });

  if (!product) {
    throw new ProductError("Không tìm thấy sản phẩm.", 404);
  }

  const totalStock = product.variants.reduce(
    (total, variant) => total + variant.stockQuantity,
    0,
  );

  return {
    ...addSaleInfo(product),
    totalStock,
    inStock: totalStock > 0,
  };
}

// 3. Lấy danh sách sản phẩm đang SALE
export async function getSaleProducts(
  options: Partial<SaleProductListOptions> = {},
) {
  const { page = 1, limit = 12, categoryId, sortBy = "newest" } = options;

  const now = new Date();

  const where: Prisma.ProductWhereInput = {
    salePercent: {
      gt: 0,
      lte: 100,
    },

    ...(categoryId ? { categoryId } : {}),

    AND: [
      {
        OR: [{ saleStartAt: null }, { saleStartAt: { lte: now } }],
      },
      {
        OR: [{ saleEndAt: null }, { saleEndAt: { gte: now } }],
      },
    ],
  };

  // Lấy sản phẩm SALE từ database
  const products = await prisma.product.findMany({
    where,
    select: productSelect,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
  });

  // Tính giá SALE
  const saleProducts = products
    .map(addSaleInfo)
    .filter((product) => product.isSale);

  // Sắp xếp
  switch (sortBy) {
    case "price_asc":
      saleProducts.sort(
        (a, b) =>
          a.minVariantPrice - b.minVariantPrice ||
          b.createdAt.getTime() - a.createdAt.getTime(),
      );
      break;

    case "price_desc":
      saleProducts.sort(
        (a, b) =>
          b.minVariantPrice - a.minVariantPrice ||
          b.createdAt.getTime() - a.createdAt.getTime(),
      );
      break;

    case "discount_desc":
      saleProducts.sort(
        (a, b) =>
          b.minVariantPricing.discountAmount -
            a.minVariantPricing.discountAmount ||
          b.createdAt.getTime() - a.createdAt.getTime(),
      );
      break;

    case "discount_percent_desc":
      saleProducts.sort(
        (a, b) =>
          (b.salePercent ?? 0) - (a.salePercent ?? 0) ||
          b.createdAt.getTime() - a.createdAt.getTime(),
      );
      break;

    case "newest":
    default:
      break;
  }

  // Phân trang sau khi sắp xếp
  const total = saleProducts.length;
  const skip = (page - 1) * limit;
  const data = saleProducts.slice(skip, skip + limit);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
}
