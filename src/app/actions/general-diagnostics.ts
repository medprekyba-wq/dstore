"use server";

import { diagnosticCollections, isDiagnosticCollectionSlug, type DiagnosticCollectionSlug } from "@/lib/diagnostic-collections";
import { authenticate } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";
import { revalidateTag } from "next/cache";

export async function saveDiagnosticCollectionCategories(
  collection: DiagnosticCollectionSlug,
  categoryIds: number[]
) {
  try {
    const session = await authenticate();
    if (!session) {
      return { success: false, message: "Unauthorized" };
    }

    if (!isDiagnosticCollectionSlug(collection)) {
      return { success: false, message: "Invalid diagnostic collection" };
    }
    const { id, title } = diagnosticCollections[collection];

    if (
      !Array.isArray(categoryIds) ||
      categoryIds.some((id) => !Number.isSafeInteger(id) || id <= 0)
    ) {
      return { success: false, message: "Invalid category selection" };
    }

    const uniqueIds = [...new Set(categoryIds)];
    const validCategories = await prisma.category.findMany({
      where: { id: { in: uniqueIds }, parentId: null },
      select: { id: true },
    });

    if (validCategories.length !== uniqueIds.length) {
      return {
        success: false,
        message: "Select only existing Level 1 categories.",
      };
    }

    await prisma.generalDiagnosticsSetting.upsert({
      where: { id },
      create: { id, categoryIds: uniqueIds },
      update: { categoryIds: uniqueIds },
    });

    revalidateTag(collection, { expire: 0 });

    return { success: true, message: `${title} settings saved.` };
  } catch (error) {
    console.error("Error saving diagnostic collection:", error);
    return { success: false, message: "Failed to save settings." };
  }
}

export async function saveGeneralDiagnosticsCategories(categoryIds: number[]) {
  return saveDiagnosticCollectionCategories("general-diagnostics", categoryIds);
}
