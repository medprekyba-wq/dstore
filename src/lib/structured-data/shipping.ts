import { SHIPPING_CONFIG as c } from "@/lib/shipping-config";
const period = (min: number, max: number) => ({ "@type": "ServicePeriod", duration: { "@type": "QuantitativeValue", minValue: min, maxValue: max, unitCode: "DAY" }, businessDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] });
export function shippingService(url: string) {
  return { "@type": "ShippingService", "@id": `${url}/terms-condition#shipping-delivery`, name: c.methods.regular.name, fulfillmentType: "FulfillmentTypeDelivery",
    description: "Worldwide shipping from Lithuania, subject to temporary postal and courier restrictions.",
    handlingTime: period(c.handling.min, c.handling.max),
    shippingConditions: c.regions.filter(r => r.countries.length > 0).flatMap(r => c.rates.map(rate => ({
      "@type": "ShippingConditions", shippingDestination: r.countries.map(country => ({ "@type": "DefinedRegion", addressCountry: country })),
      orderValue: { "@type": "MonetaryAmount", currency: c.currency, minValue: rate.min, ...(rate.max !== null ? { maxValue: rate.max } : {}) },
      shippingRate: { "@type": "MonetaryAmount", currency: c.currency, value: rate.price }, transitTime: period(r.min, r.max),
    }))),
  };
}
