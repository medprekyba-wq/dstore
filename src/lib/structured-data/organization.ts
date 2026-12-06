import { shippingService } from "./shipping";
import { returnPolicy } from "./returns";
export const SITE_URL = (process.env.SITE_URL || "https://www.diagnostore.com").replace(/\/+$/, "");
export const STORE_ID = `${SITE_URL}/#organization`;
export function organizationJsonLd(policy?: "shipping" | "returns") {
  return { "@context": "https://schema.org", "@type": "OnlineStore", "@id": STORE_ID,
    name: "DiagnoStore", legalName: "MB MED Prekyba", url: SITE_URL,
    ...(policy === "shipping" ? { hasShippingService: shippingService(SITE_URL) } : {}),
    ...(policy === "returns" ? { hasMerchantReturnPolicy: returnPolicy(SITE_URL) } : {}),
  };
}
