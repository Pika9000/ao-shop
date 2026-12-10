import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  AddressError,
  deleteAddress,
  updateAddress,
} from "@/services/address.service";
import { getAuthUserId } from "@/lib/get-auth-user";
import { upsertAddressSchema } from "@/lib/validators/address.validator";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PUT: Cập nhật địa chỉ hoặc đặt địa chỉ mặc định
export async function PUT(request: NextRequest, { params }: RouteContext) {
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

    const { id } = await params;

    if (!id?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "ID địa chỉ không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const body = await request.json();
    const validatedData = upsertAddressSchema.parse(body);

    const updated = await updateAddress(userId, id, validatedData);

    return NextResponse.json({
      success: true,
      message: "Cập nhật địa chỉ thành công.",
      data: updated,
    });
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
            : "Lỗi máy chủ khi cập nhật địa chỉ.",
      },
      { status },
    );
  }
}

// DELETE: Xóa địa chỉ
export async function DELETE(request: NextRequest, { params }: RouteContext) {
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

    const { id } = await params;

    if (!id?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "ID địa chỉ không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const result = await deleteAddress(userId, id);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    const status = error instanceof AddressError ? error.statusCode : 500;

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof AddressError
            ? error.message
            : "Lỗi máy chủ khi xóa địa chỉ.",
      },
      { status },
    );
  }
}
