export const RETURN_DAYS = 30;

export function returnPolicy(url: string) {
  return {
    "@type": "MerchantReturnPolicy",
    "@id": `${url}/returns-refunds#policy`,
    merchantReturnLink: `${url}/returns-refunds`,
  };
}
