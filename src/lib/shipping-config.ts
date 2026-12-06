import { SHIPPING_COUNTRIES } from "./countries";

const EU_COUNTRIES: readonly string[] = ["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE"];
const NORTH_AMERICA_COUNTRIES: readonly string[] = ["US","CA"];
export const PRIMARY_SHIPPING_COUNTRIES = SHIPPING_COUNTRIES.filter(country => EU_COUNTRIES.includes(country) || NORTH_AMERICA_COUNTRIES.includes(country));

export const SHIPPING_CONFIG = {
  currency: "USD", originCountry: "LT", showExpressShipping: false,
  handling: { min: 1, max: 2 },
  rates: [
    { min: 0, max: 99.99, price: 8.95, label: "Under $100" },
    { min: 100, max: 150, price: 14.95, label: "$100–$150" },
    { min: 150.01, max: null, price: 19.95, label: "Over $150" },
  ],
  methods: {
    regular: { name: "Regular Shipping (Tracked Airmail)" },
    fedex: { name: "FedEx", price: 65, image: "/images/checkout/fedex.svg" },
    dhl: { name: "DHL", price: 90, image: "/images/checkout/dhl.svg" },
  },
  regions: [
    { name: "European Union", countries: SHIPPING_COUNTRIES.filter(country => EU_COUNTRIES.includes(country)), min: 7, max: 12 },
    { name: "United States and Canada", countries: SHIPPING_COUNTRIES.filter(country => NORTH_AMERICA_COUNTRIES.includes(country)), min: 7, max: 14 },
    { name: "Other countries worldwide", countries: SHIPPING_COUNTRIES.filter(country => !PRIMARY_SHIPPING_COUNTRIES.includes(country)), min: 10, max: 24 },
  ],
} as const;
export function calculateShippingPrice(total: number): number {
  const cents = Math.round(total * 100);
  return SHIPPING_CONFIG.rates[cents < 10000 ? 0 : cents <= 15000 ? 1 : 2].price;
}
