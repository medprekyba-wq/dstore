import { SHIPPING_CONFIG as c, calculateShippingPrice, PRIMARY_SHIPPING_COUNTRIES } from "@/lib/shipping-config";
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


// Shipping cost for a single item at the advertised offer price.
export function offerShippingDetails(price: number) {
  const duration = (min: number, max: number) => ({
    "@type": "QuantitativeValue",
    minValue: min,
    maxValue: max,
    unitCode: "DAY",
  });
  return c.regions.flatMap(region => region.countries.filter(country => PRIMARY_SHIPPING_COUNTRIES.includes(country)).map(country => ({
    "@type": "OfferShippingDetails",
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: country,
    },
    shippingRate: {
      "@type": "MonetaryAmount",
      currency: c.currency,
      value: calculateShippingPrice(price),
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: duration(c.handling.min, c.handling.max),
      transitTime: duration(region.min, region.max),
      businessDays: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(day => `https://schema.org/${day}`),
      },
    },
  })));
}
