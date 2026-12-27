import { prisma } from "@/lib/prismaDB";
import { SITE_URL } from "@/lib/structured-data/organization";
import { SHIPPING_CONFIG } from "@/lib/shipping-config";
import { connection } from "next/server";

function xml(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function plain(value: string) {
  return value.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();
}
function url(value: string) {
  if (!value?.trim()) return "";
  try { const u = new URL(value, `${SITE_URL}/`); return ["http:", "https:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
}
function tag(name: string, value: string) { return `<g:${name}>${xml(value)}</g:${name}>`; }

export async function GET() {
  await connection();
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { id: "asc" },
      select: { id: true, title: true, slug: true, shortDescription: true, description: true, price: true, discountedPrice: true, quantity: true, manufacturer: true, category: { select: { title: true } }, productImages: { select: { image: true } }, variantGroups: { orderBy: { position: "asc" }, select: { options: { orderBy: { position: "asc" }, select: { isDefault: true, priceAdjustment: true } } } } },
    });
    const items: string[] = [];
    const skipped: { id: string; slug: string; reason: string }[] = [];
    for (const p of products) {
      const skip = (reason: string) => skipped.push({ id: p.id, slug: p.slug, reason });
      const adjustment = p.variantGroups.reduce((total, group) => {
        const option = group.options.find(o => o.isDefault) ?? group.options[0];
        return total + Number(option?.priceAdjustment ?? 0);
      }, 0);
      const price = Number(p.price) + adjustment;
      const sale = p.discountedPrice == null ? null : Number(p.discountedPrice) + adjustment;
      if (!Number.isFinite(price) || price <= 0 || (sale !== null && (!Number.isFinite(sale) || sale <= 0 || sale > price))) { skip("Invalid price"); continue; }
      const images = [...new Set(p.productImages.map(i => url(i.image)).filter(Boolean))];
      const title = plain(p.title).slice(0, 150);
      const description = (plain(p.shortDescription || "") || plain(p.description || "")).slice(0, 5000);
      if (!title || !description || !p.slug || !images.length) {
        skip([!title && "Missing title", !description && "Missing description", !p.slug && "Missing slug", !images.length && "Missing image"].filter(Boolean).join(", "));
        continue;
      }
      const currency = SHIPPING_CONFIG.currency;
      items.push(`<item>\n${[
        tag("id", p.id), tag("title", title), tag("description", description),
        tag("link", `${SITE_URL}/products/${encodeURIComponent(p.slug)}`),
        tag("image_link", images[0]), ...images.slice(1, 11).map(i => tag("additional_image_link", i)),
        tag("price", `${price.toFixed(2)} ${currency}`),
        ...(sale !== null && sale < price ? [tag("sale_price", `${sale.toFixed(2)} ${currency}`)] : []),
        tag("availability", p.quantity > 0 ? "in_stock" : "out_of_stock"),
        tag("condition", "new"), tag("product_type", p.category.title.slice(0, 750)),
        ...(p.manufacturer?.trim() ? [tag("brand", p.manufacturer.trim().slice(0, 70))] : []),
        tag("ships_from_country", SHIPPING_CONFIG.originCountry),
      ].join("\n")}\n</item>`);
    }
    console.info("Merchant feed summary", { total: products.length, exported: items.length, skipped: skipped.length });
    for (const item of skipped) console.warn("Merchant feed skipped product", item);
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>\n<title>DiagnoStore</title>\n<link>${xml(SITE_URL)}</link>\n<description>DiagnoStore product catalog</description>\n${items.join("\n")}\n</channel></rss>`;
    return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=300" } });
  } catch (error) {
    console.error("Merchant feed generation failed", error);
    return new Response("Feed temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
