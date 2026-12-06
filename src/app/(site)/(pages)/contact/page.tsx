import { Suspense } from "react";
import FAQSection from "@/components/FAQ/FAQSection";
import { getPageFAQs } from "@/lib/faq";
import type { Metadata } from "next";
import Contact from "@/components/Contact";
import { getSiteName } from "@/get-api-data/seo-setting";
import Breadcrumb from "@/components/Common/Breadcrumb";

export const generateMetadata = async (): Promise<Metadata> => {
  const siteName = await getSiteName();

  return {
    title: `Contact Us | ${siteName}`,
    description: `Contact ${siteName}, operated by MB MED Prekyba in Klaipėda, Lithuania, for product enquiries, orders and customer support.`,
    alternates: { canonical: "https://www.diagnostore.com/contact" },
  };
};

async function ContactFAQs() {
  const faqItems = await getPageFAQs("contact");
  return <FAQSection items={faqItems} />;
}

const ContactPage = () => {

  return (
    <main>
      <Breadcrumb
        items={[
          {
            label: "Home",
            href: "/",
          },
          {
            label: "Contact",
            href: "/contact",
          },
        ]}
        seoHeading={false}
      />

      <Contact />
      <Suspense fallback={null}>
        <ContactFAQs />
      </Suspense>
    </main>
  );
};

export default ContactPage;
