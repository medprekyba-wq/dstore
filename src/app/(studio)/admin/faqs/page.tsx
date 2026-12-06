import Link from "next/link";
import { Suspense } from "react";
import { PlusIcon } from "@/assets/icons";
import { prisma } from "@/lib/prismaDB";
import { requireFaqAdmin } from "./data";
import FaqArea from "./_components/FaqArea";

export default function FaqPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto p-6 bg-white border rounded-xl border-gray-3">
          Loading FAQs...
        </div>
      }
    >
      <FaqContent />
    </Suspense>
  );
}

async function FaqContent() {
  await requireFaqAdmin();

  const faqs = await prisma.faq.findMany({
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "asc" },
    ],
    select: {
      id: true,
      question: true,
      scope: true,
      group: true,
      sortOrder: true,
      isActive: true,
      product: {
        select: {
          title: true,
        },
      },
      category: {
        select: {
          title: true,
        },
      },
      pageSlug: true,
    },
  });

  return (
    <div className="max-w-5xl mx-auto bg-white border rounded-xl shadow-1 border-gray-3">
      <div className="flex flex-col justify-between gap-4 px-6 py-5 border-b sm:items-center sm:flex-row border-gray-3">
        <h2 className="text-base font-semibold text-dark">
          All FAQs
        </h2>

        <Link
          href="/admin/faqs/add"
          className="inline-flex items-center gap-2 py-3 text-sm text-white rounded-lg bg-dark px-7"
        >
          <PlusIcon className="w-3 h-3" />
          Add FAQ
        </Link>
      </div>

      <FaqArea faqs={faqs} />
    </div>
  );
}