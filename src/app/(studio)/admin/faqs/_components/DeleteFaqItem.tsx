"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TrashIcon } from "@/assets/icons";
import { confirmDialog, successDialog } from "@/utils/confirmDialog";
import toast from "react-hot-toast";
export default function DeleteFaqItem({id}:{id:string}) {
 const [busy,setBusy]=useState(false);const router=useRouter();
 async function remove(){setBusy(true);try{if(!await confirmDialog("Are you sure?","Delete this FAQ?"))return;const response=await fetch(`/api/faq/${id}`,{method:"DELETE"});const result=await response.json();if(!response.ok||!result.success)throw new Error(result.message||"Failed to delete FAQ");successDialog("FAQ deleted successfully");router.refresh();}catch(e){toast.error(e instanceof Error?e.message:"Failed to delete FAQ");}finally{setBusy(false);}}
 return <button type="button" disabled={busy} onClick={remove} title="Delete" aria-label="Delete FAQ" className="p-1.5 border rounded-md text-gray-6 hover:text-red size-8 inline-flex items-center justify-center border-gray-3 disabled:opacity-50"><TrashIcon/></button>;
}
