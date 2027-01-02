import type { Metadata } from "next";
import { getSeoSettings } from "@/get-api-data/seo-setting";
import PaymentConfirmation from "./PaymentConfirmation";

export const metadata: Metadata = {
  title: "Payment Confirmation | DiagnoStore",
  robots: { index: false, follow: false },
};

export default async function PaymentConfirmationPage() {
  const settings = await getSeoSettings();
  return <PaymentConfirmation trackingEnabled={Boolean(settings?.gtmId)} />;
}
