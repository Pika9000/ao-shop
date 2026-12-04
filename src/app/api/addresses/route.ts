import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  AddressError,
  createAddress,
  getMyAddresses,
} from "@/services/address.service";
import { getAuthUserId } from "@/lib/get-auth-user";
import { upsertAddressSchema } from "@/lib/validators/address.validator";

// GET: Lấy danh sách địa chỉ
export async function GET() {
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

    const addresses = await getMyAddresses(userId);

    return NextResponse.json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    const status = error instanceof AddressError ? error.statusCode : 500;

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof AddressError
            ? error.message
            : "Lỗi máy chủ khi lấy sổ địa chỉ.",
      },
      { status },
    );
  }
}

// POST: Thêm địa chỉ mới
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const validatedData = upsertAddressSchema.parse(body);

    const newAddress = await createAddress(userId, validatedData);

    return NextResponse.json(
      {
        success: true,
        message: "Thêm địa chỉ thành công.",
        data: newAddress,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Thông tin địa chỉ không hợp lệ.",
          errors: error.issues,
        },
        { status: 400 },
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Dữ liệu JSON không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const status = error instanceof AddressError ? error.statusCode : 500;

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof AddressError
            ? error.message
            : "Lỗi máy chủ khi thêm địa chỉ.",
      },
      { status },
    );
  }
}
