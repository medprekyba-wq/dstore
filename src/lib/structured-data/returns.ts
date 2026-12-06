import { SHIPPING_CONFIG } from "@/lib/shipping-config";

export const RETURN_DAYS = 30;

export function returnPolicy(url: string) {
  return {
    "@type": "MerchantReturnPolicy",
    "@id": `${url}/returns-refunds#policy`,
    merchantReturnLink: `${url}/returns-refunds`,
    applicableCountry: SHIPPING_CONFIG.regions.flatMap(region => [...region.countries]),
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: RETURN_DAYS,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    customerRemorseReturnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    itemDefectReturnFees: "https://schema.org/FreeReturn",
  };
}
