import { prisma } from "@/lib/prismaDB";
import { cacheTag } from "next/cache";


export const getCountdowns = async (activeOnly = false) => {
  "use cache";
  cacheTag("countdowns", "products");
  return await prisma.countdown.findMany({
    ...(activeOnly ? { where: { product: { isActive: true } } } : {}),
    orderBy: { updatedAt: "desc" },
    include: {
      product: {
        select: {
          title: true,
        },
      },
    },
  });
};