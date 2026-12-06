import { authenticate } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";
import { redirect } from "next/navigation";
export async function requireFaqAdmin() {
  const session = await authenticate();
  if (!session) redirect("/signin");
  const user = await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});
  if (!user || !["ADMIN","MANAGER"].includes(user.role)) redirect("/");
}
export async function getOptions() {
  const [products,categories] = await Promise.all([
    prisma.product.findMany({select:{id:true,title:true},orderBy:{title:"asc"}}),
    prisma.category.findMany({select:{id:true,title:true},orderBy:{title:"asc"}}),
  ]);
  return {products,categories};
}
