import type { Metadata } from "next";
import PolicyJsonLd from "@/components/Common/PolicyJsonLd";
import { organizationJsonLd } from "@/lib/structured-data/organization";
import Home from "@/components/Home";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  return (
    <>
      <PolicyJsonLd data={organizationJsonLd()} />
      <Home />
    </>
  );
}