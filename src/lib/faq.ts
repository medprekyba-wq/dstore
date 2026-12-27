import { cacheTag } from "next/cache";
import { prisma } from "@/lib/prismaDB";
import { FaqScope } from "@prisma/client";

export async function getGlobalFAQs() {
  "use cache";
  cacheTag("faqs");
  return prisma.faq.findMany({
    where: {
      scope: FaqScope.GLOBAL,
      isActive: true,
    },
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "asc" },
    ],
  });
}

export async function getProductFAQs(
  productId: string
) {
  "use cache";
  cacheTag("faqs", "products");
  return prisma.faq.findMany({
    where: {
      scope: FaqScope.PRODUCT,
      product: { isActive: true },
      productId,
      isActive: true,
    },
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "asc" },
    ],
  });
}

export async function getCategoryFAQs(
  categoryId: number
) {
  "use cache";
  cacheTag("faqs");
  return prisma.faq.findMany({
    where: {
      scope: FaqScope.CATEGORY,
      categoryId,
      isActive: true,
    },
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "asc" },
    ],
  });
}

export async function getPageFAQs(
  pageSlug: string
) {
  "use cache";
  cacheTag("faqs");
  return prisma.faq.findMany({
    where: {
      scope: FaqScope.PAGE,
      pageSlug,
      isActive: true,
    },
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "asc" },
    ],
  });
}