import { prisma } from "@/lib/prismaDB";
import { getActiveProductIds, parseProductIds } from "@/lib/product-availability";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const ids = parseProductIds(body?.ids);
  if (!ids || typeof body.query !== "string" || body.query.length > 200) {
    return NextResponse.json({ error: "Invalid search" }, { status: 400 });
  }
  const terms = body.query.trim().split(/\s+/).filter(Boolean).slice(0, 10) as string[];
  const [activeIds, products] = await Promise.all([
    ids.length ? getActiveProductIds(ids) : Promise.resolve([]),
    prisma.product.findMany({
      where: {
        isActive: true,
        AND: terms.map((term) => ({
          OR: [
            { title: { contains: term, mode: "insensitive" as const } },
            { manufacturer: { contains: term, mode: "insensitive" as const } },
            { sku: { contains: term, mode: "insensitive" as const } },
            { shortDescription: { contains: term, mode: "insensitive" as const } },
          ],
        })),
      },
      orderBy: [{ weight: "asc" }, { id: "asc" }],
      take: 30,
      select: {
        id: true, slug: true, title: true, price: true, discountedPrice: true,
        productImages: { select: { image: true }, take: 1 },
      },
    }),
  ]);
  return NextResponse.json({ activeIds, products: products.map((p) => ({
    id: p.id,
    objectID: `/products/${p.slug}`,
    url: `/products/${p.slug}`,
    name: p.title,
    imageURL: p.productImages[0]?.image ?? "",
    price: p.price.toNumber(),
    discountedPrice: p.discountedPrice?.toNumber() ?? null,
    liveCatalog: true,
  })) }, { headers: { "Cache-Control": "no-store" } });
}
