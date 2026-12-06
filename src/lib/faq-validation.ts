import { z } from "zod";

export const faqSchema = z.object({
  question: z.string().trim().min(3).max(500),
  answer: z.string().trim().min(1).max(50000),
  group: z.string().trim().max(100).nullable().optional(),

  scope: z.enum([
    "GLOBAL",
    "PRODUCT",
    "CATEGORY",
    "PAGE",
  ]).default("GLOBAL"),

  productId: z.string().min(1).nullable().optional(),
  categoryId: z.number().int().positive().nullable().optional(),
  pageSlug: z.string().trim().min(1).nullable().optional(),

  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
}).superRefine((data, ctx) => {
  if (data.scope === "PRODUCT" && !data.productId) {
    ctx.addIssue({
      code: "custom",
      path: ["productId"],
      message: "Please select a product",
    });
  }

  if (data.scope === "CATEGORY" && !data.categoryId) {
    ctx.addIssue({
      code: "custom",
      path: ["categoryId"],
      message: "Please select a category",
    });
  }

  if (data.scope === "PAGE" && !data.pageSlug) {
    ctx.addIssue({
      code: "custom",
      path: ["pageSlug"],
      message: "Please specify a page slug",
    });
  }
});

export function normalizeFaq(
  data: z.infer<typeof faqSchema>
) {
  return {
    question: data.question,
    answer: data.answer,
    group: data.group || null,
    scope: data.scope,

    productId:
      data.scope === "PRODUCT"
        ? data.productId
        : null,

    categoryId:
      data.scope === "CATEGORY"
        ? data.categoryId
        : null,

    pageSlug:
      data.scope === "PAGE"
        ? data.pageSlug
        : null,

    sortOrder: data.sortOrder,
    isActive: data.isActive,
  };
}