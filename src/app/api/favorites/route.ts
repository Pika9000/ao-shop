import { NextRequest, NextResponse } from "next/server";
import { getAuthUserId } from "@/lib/get-auth-user";
import {
  addFavoriteSchema,
  getFavoriteSchema,
} from "@/lib/validators/favorite.validator";
import { addFavorite, getFavorites } from "@/services/favorite.service";

// GET: Lấy danh sách sản phẩm yêu thích

export async function GET(request: NextRequest) {
  try {
    // 1. Kiểm tra đăng nhập
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { message: "Bạn cần đăng nhập để xem danh sách yêu thích" },
        { status: 401 },
      );
    }

    // 2. Lấy tham số phân trang
    const searchParams = request.nextUrl.searchParams;

    const rawPagination = {
      page: searchParams.get("page") ?? "1",
      limit: searchParams.get("limit") ?? "10",
    };

    // 3. Kiểm tra dữ liệu bằng Zod
    const paginationResult = getFavoriteSchema.safeParse(rawPagination);

    if (!paginationResult.success) {
      console.error("Lỗi validate phân trang:", paginationResult.error.issues);

      return NextResponse.json(
        {
          message: "Tham số phân trang không hợp lệ",
          errors: paginationResult.error.issues,
          received: rawPagination,
        },
        { status: 400 },
      );
    }

    // 4. Lấy danh sách yêu thích
    const result = await getFavorites(userId, paginationResult.data);

    return NextResponse.json(
      {
        message: "Lấy danh sách yêu thích thành công",
        data: result.favorites,
        pagination: result.pagination,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/favorites error:", error);

    return NextResponse.json(
      { message: "Không thể lấy danh sách yêu thích" },
      { status: 500 },
    );
  }
}

// POST: Thêm sản phẩm vào danh sách yêu thích
export async function POST(request: NextRequest) {
  try {
    // Kiểm tra đăng nhập
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { message: "Bạn cần đăng nhập để sử dụng chức năng này" },
        { status: 401 },
      );
    }

    // Lấy dữ liệu frontend gửi lên
    const body = await request.json();

    // Kiểm tra dữ liệu đầu vào
    const { productId } = addFavoriteSchema.parse(body);

    // Gọi service thêm sản phẩm yêu thích
    const favorite = await addFavorite(userId, productId);

    return NextResponse.json(
      {
        message: "Thêm sản phẩm vào yêu thích thành công",
        data: favorite,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/favorites error:", error);

    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { message: "Dữ liệu không hợp lệ" },
        { status: 400 },
      );
    }

    if (error instanceof Error && error.message === "Sản phẩm không tồn tại") {
      return NextResponse.json({ message: error.message }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Không thể thêm sản phẩm vào yêu thích" },
      { status: 500 },
    );
  }
}
