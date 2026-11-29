import { z } from "zod";

const singleIdRule = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? "Product ID là bắt buộc"
        : "Product ID phải là chuỗi ký tự",
  })
  .trim()
  .min(1, "Product ID không được để trống");

export const productIdSchema = z.object({
  productId: singleIdRule,
});

export const addFavoriteSchema = productIdSchema;
export const removeFavoriteSchema = productIdSchema;

// Chấp nhận CẢ 1 ID đơn lẻ LẪN 1 mảng nhiều ID
export const checkFavoriteSchema = z
  .union([
    z.object({ productId: singleIdRule }),
    z.object({
      productIds: z
        .array(singleIdRule, {
          error: "Product IDs phải là một mảng chuỗi",
        })
        .min(1, "Phải có ít nhất một sản phẩm")
        .max(100, "Chỉ được kiểm tra tối đa 100 sản phẩm"),
    }),
  ])
  .transform((data) => {
    const rawIds = "productId" in data ? [data.productId] : data.productIds;
    // Loại bỏ ID trùng lặp (nếu có) và đánh dấu xem client gửi 1 hay nhiều
    return {
      productIds: [...new Set(rawIds)],
      isSingle: "productId" in data,
    };
  });

export const getFavoriteSchema = z.object({
  page: z.coerce
    .number()
    .int("Page phải là số nguyên")
    .min(1, "Page phải lớn hơn hoặc bằng 1")
    .default(1),

  limit: z.coerce
    .number()
    .int("Limit phải là số nguyên")
    .min(1, "Limit phải lớn hơn hoặc bằng 1")
    .max(50, "Limit không được vượt quá 50")
    .default(10),
});

export type AddFavoriteSchema = z.infer<typeof addFavoriteSchema>;
export type RemoveFavoriteSchema = z.infer<typeof removeFavoriteSchema>;
export type CheckFavoriteSchema = z.infer<typeof checkFavoriteSchema>;
export type GetFavoriteSchema = z.infer<typeof getFavoriteSchema>;
