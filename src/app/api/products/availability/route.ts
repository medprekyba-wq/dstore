import { getActiveProductIds, parseProductIds } from "@/lib/product-availability";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const ids = parseProductIds(body?.ids);
  if (!ids) return NextResponse.json({ error: "Invalid product IDs" }, { status: 400 });
  const activeIds = ids.length ? await getActiveProductIds(ids) : [];
  return NextResponse.json({ activeIds }, { headers: { "Cache-Control": "no-store" } });
}
