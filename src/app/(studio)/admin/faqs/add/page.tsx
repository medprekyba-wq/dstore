import FaqForm from "../_components/FaqForm";
import { requireFaqAdmin, getOptions } from "../data";
export default async function Page() {
  await requireFaqAdmin();
  const options = await getOptions();
  return <div className="w-full max-w-4xl mx-auto bg-white border rounded-xl shadow-1 border-gray-3"><div className="px-6 py-5 border-b border-gray-3"><h1 className="text-base font-semibold text-dark">Add FAQ</h1></div><div className="p-6"><FaqForm {...options} /></div></div>;
}
