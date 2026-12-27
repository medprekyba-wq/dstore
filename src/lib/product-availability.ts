import "server-only";
import { prisma } from "@/lib/prismaDB";

export async function getActiveProductIds(ids: string[]) {
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    select: { id: true },
  });
  return products.map(({ id }) => id);
}

export function parseProductIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > 1000 ||
      !value.every((id) => typeof id === "string" && id.length > 0 && id.length <= 128)) {
    return null;
  }
  return [...new Set<string>(value)];
}
