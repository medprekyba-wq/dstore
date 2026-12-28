import { prisma } from "@/lib/prismaDB";
import { NextRequest, NextResponse } from "next/server";

const noStore = { "Cache-Control": "no-store" };

function tagVariants(value: string) {
  return [...new Set([
    value,
    value.toLowerCase(),
    value.toUpperCase(),
    value.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()),
  ])];
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (typeof body?.query !== "string" || body.query.length > 200) {
    return NextResponse.json({ error: "Invalid search" }, {
      status: 400,
      headers: noStore,
    });
  }

  const query = body.query.trim().replace(/\s+/g, " ");
  const terms: string[] = query.split(" ").filter(Boolean).slice(0, 10);

  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(terms.length > 0 ? {
          OR: [
            {
              AND: terms.map((term) => ({
                OR: [
                  { title: { contains: term, mode: "insensitive" as const } },
                  { manufacturer: { contains: term, mode: "insensitive" as const } },
                  { sku: { contains: term, mode: "insensitive" as const } },
                  { shortDescription: { contains: term, mode: "insensitive" as const } },
                  { tags: { hasSome: tagVariants(term) } },
                ],
              })),
            },
            { tags: { hasSome: tagVariants(query) } },
          ],
        } : {}),
      },
      orderBy: [{ weight: "asc" }, { id: "asc" }],
      take: terms.length === 0 ? 10 : 30,
      select: {
        id: true,
        slug: true,
        title: true,
        price: true,
        discountedPrice: true,
        productImages: { select: { image: true }, take: 1 },
      },
    });

    return NextResponse.json({
      products: products.map((product) => ({
        id: product.id,
        url: `/products/${product.slug}`,
        name: product.title,
        imageURL: product.productImages[0]?.image ?? "",
        price: product.price.toNumber(),
        discountedPrice: product.discountedPrice?.toNumber() ?? null,
      })),
    }, { headers: noStore });
  } catch (error) {
    console.error("Product search failed", error);
    return NextResponse.json({ error: "Product search failed" }, {
      status: 500,
      headers: noStore,
    });
  }
}
