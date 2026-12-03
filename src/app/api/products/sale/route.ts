import { NextRequest, NextResponse } from "next/server";
import { getSaleProducts } from "@/services/product.service";
import { saleProductQuerySchema } from "@/lib/validators/product.validator";

// GET: Lấy danh sách sản phẩm đang SALE
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Lấy tham số tìm kiếm
    const query = {
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      categoryId: searchParams.get("categoryId") ?? undefined,
      sortBy: searchParams.get("sortBy") ?? undefined,
    };

    // Validate tham số bằng Zod
    const parsed = saleProductQuerySchema.safeParse(query);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Tham số tìm kiếm sản phẩm SALE không hợp lệ.",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    // Lấy sản phẩm SALE từ service
    const result = await getSaleProducts(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Lấy danh sách sản phẩm SALE thành công.",
        data: result.data,
        pagination: result.pagination,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/products/sale error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể lấy danh sách sản phẩm SALE.",
      },
      { status: 500 },
    );
  }
}
