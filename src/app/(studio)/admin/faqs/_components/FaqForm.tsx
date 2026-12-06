"use client";
import type { Faq, FaqScope } from "@prisma/client";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import TiptapEditor from "../../_components/TiptapEditor";
import ProductSelect from "../../_components/ProductSelect";
type Values = {question:string;answer:string;group:string;scope:FaqScope;productId:string;categoryId:string;pageSlug:string;sortOrder:number;isActive:boolean};
const fieldClass = "rounded-lg border border-gray-3 h-11 w-full px-4 text-sm focus:border-blue focus:outline-none";
export default function FaqForm({faq,products,categories}:{faq?:Faq;products:{id:string;title:string}[];categories:{id:number;title:string}[]}) {
 const router=useRouter();
 const {register,control,watch,handleSubmit,formState:{errors,isSubmitting}}=useForm<Values>({defaultValues:{question:faq?.question??"",answer:faq?.answer??"",group:faq?.group??"",scope:faq?.scope??"GLOBAL",productId:faq?.productId??"",categoryId:faq?.categoryId?.toString()??"",pageSlug:faq?.pageSlug??"",sortOrder:faq?.sortOrder??0,isActive:faq?.isActive??true},shouldUnregister:false});
 const scope=watch("scope");
 async function save(v:Values) {
  if (v.scope==="PRODUCT"&&!v.productId || v.scope==="CATEGORY"&&!v.categoryId || v.scope==="PAGE"&&!v.pageSlug.trim()) {toast.error("Select an FAQ target");return;}
  try {
   const response=await fetch(faq?`/api/faq/${faq.id}`:"/api/faq",{method:faq?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...v,productId:v.scope==="PRODUCT"?v.productId:null,categoryId:v.scope==="CATEGORY"?Number(v.categoryId):null,pageSlug:v.scope==="PAGE"?v.pageSlug.trim():null})});
   const result=await response.json();
   if(!response.ok||!result.success) throw new Error(result.message||"Failed to save FAQ");
   toast.success("FAQ saved successfully");router.push("/admin/faqs");router.refresh();
  } catch(e){toast.error(e instanceof Error?e.message:"Failed to save FAQ");}
 }
 return <form onSubmit={handleSubmit(save)} className="flex flex-col gap-5">
  <label className="text-sm text-gray-6">Question<input className={fieldClass} {...register("question",{required:true,minLength:3,maxLength:500})}/>{errors.question&&<span className="text-red">Enter a question (3–500 characters)</span>}</label>
  <Controller name="answer" control={control} rules={{validate:v=>!!v.replace(/<[^>]*>/g,"").replace(/&nbsp;/g," ").trim()||"Answer is required"}} render={({field,fieldState})=><div><TiptapEditor label="Answer" value={field.value} onChange={field.onChange} placeholder="Enter FAQ answer..." minHeight={200}/>{fieldState.error&&<p className="text-red text-sm">{fieldState.error.message}</p>}</div>}/>
  <label className="text-sm text-gray-6">FAQ Type<select className={fieldClass} {...register("scope")}><option value="GLOBAL">Global</option><option value="PRODUCT">Product</option><option value="CATEGORY">Category</option><option value="PAGE">Page</option></select></label>
  {scope==="PRODUCT"&&<ProductSelect products={products} register={(name:"productId")=>register(name,{validate:v=>scope!=="PRODUCT"||!!v||"Product is required"})} error={errors.productId?.message}/>}
  {scope==="CATEGORY"&&<label className="text-sm text-gray-6">Category<select className={fieldClass} {...register("categoryId")}><option value="">Select a category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>}
  {scope==="PAGE"&&<label className="text-sm text-gray-6">Page slug<input className={fieldClass} placeholder="terms-condition" {...register("pageSlug")}/></label>}
  <label className="text-sm text-gray-6">FAQ Group<input className={fieldClass} maxLength={100} placeholder="Shipping & Delivery" {...register("group")}/></label>
  <label className="text-sm text-gray-6">Sort Order<input type="number" min={0} step={1} required className={fieldClass} {...register("sortOrder",{valueAsNumber:true,min:0})}/></label>
  <label className="flex gap-2 items-center text-sm"><input type="checkbox" {...register("isActive")}/> Active</label>
  <div className="flex gap-3"><button disabled={isSubmitting} className="text-white bg-blue py-3 px-5 rounded-lg disabled:opacity-50" type="submit">{isSubmitting?"Saving...":faq?"Update FAQ":"Save FAQ"}</button><Link href="/admin/faqs" className="border border-gray-3 rounded-lg px-5 py-3">Cancel</Link></div>
 </form>;
}
