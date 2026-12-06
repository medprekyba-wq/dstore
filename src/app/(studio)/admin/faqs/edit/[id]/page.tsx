import FaqForm from "../../_components/FaqForm";
import { requireFaqAdmin, getOptions } from "../../data";
import { prisma } from "@/lib/prismaDB";
import { notFound } from "next/navigation";
export default async function Page({ params }: { params: Promise<{id:string}> }) {
  await requireFaqAdmin();
  const {id} = await params;
  const faq = await prisma.faq.findUnique({where:{id}});
  if (!faq) notFound();
  const options = await getOptions();
  return <div className="w-full max-w-4xl mx-auto bg-white border rounded-xl shadow-1 border-gray-3"><div className="px-6 py-5 border-b border-gray-3"><h1 className="text-base font-semibold text-dark">Edit FAQ</h1></div><div className="p-6"><FaqForm {...options} faq={faq}/></div></div>;
}
