import { sanitizeFaqHtml } from "@/lib/sanitize-html";
import { prisma } from "@/lib/prismaDB";
import { authenticate } from "@/lib/auth";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "@/utils/sendResponse";
import {
  faqSchema,
  normalizeFaq,
} from "@/lib/faq-validation";
import { revalidateTag } from "next/cache";
import { NextRequest, connection } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Get a single FAQ
export async function GET(
  req: NextRequest,
  { params }: RouteContext
) {
  await connection();

  try {
    const session = await authenticate();

    if (!session) {
      return sendErrorResponse(401, "Unauthorized");
    }

    const { id } = await params;

    if (!id) {
      return sendErrorResponse(400, "FAQ ID is required");
    }

    const faq = await prisma.faq.findUnique({
      where: { id },
      include: {
        product: true,
        category: true,
      },
    });

    if (!faq) {
      return sendErrorResponse(404, "FAQ not found");
    }

    return sendSuccessResponse(
      200,
      "FAQ retrieved successfully",
      faq
    );
  } catch (error) {
    console.error("Error retrieving FAQ:", error);

    return sendErrorResponse(
      500,
      "Failed to retrieve FAQ"
    );
  }
}

// Update an existing FAQ
export async function PUT(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await authenticate();

    if (!session) {
      return sendErrorResponse(401, "Unauthorized");
    }

    const { id } = await params;

    if (!id) {
      return sendErrorResponse(400, "FAQ ID is required");
    }

    const existingFaq = await prisma.faq.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingFaq) {
      return sendErrorResponse(404, "FAQ not found");
    }

    const body = await req.json().catch(() => null);
    const result = faqSchema.safeParse(body);

    if (!result.success) {
      return sendErrorResponse(
        400,
        result.error.issues[0]?.message ||
          "Invalid FAQ data"
      );
    }

    const data = normalizeFaq(result.data);
    data.answer = sanitizeFaqHtml(data.answer);
    if (!data.answer.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim() && !/<img\b/i.test(data.answer)) {
      return sendErrorResponse(400, "FAQ answer is required");
    }

    // Validate product
    if (data.productId) {
      const product = await prisma.product.findUnique({
        where: { id: data.productId },
        select: { id: true },
      });

      if (!product) {
        return sendErrorResponse(
          400,
          "Selected product does not exist"
        );
      }
    }

    // Validate category
    if (data.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: data.categoryId },
        select: { id: true },
      });

      if (!category) {
        return sendErrorResponse(
          400,
          "Selected category does not exist"
        );
      }
    }

    const updatedFaq = await prisma.faq.update({
      where: { id },
      data,
    });

    revalidateTag("faqs", { expire: 0 });

    return sendSuccessResponse(
      200,
      "FAQ updated successfully",
      updatedFaq
    );
  } catch (error) {
    console.error("Error updating FAQ:", error);

    return sendErrorResponse(
      500,
      "Failed to update FAQ"
    );
  }
}

// Delete an FAQ
export async function DELETE(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await authenticate();

    if (!session) {
      return sendErrorResponse(401, "Unauthorized");
    }

    const { id } = await params;

    if (!id) {
      return sendErrorResponse(400, "FAQ ID is required");
    }

    const existingFaq = await prisma.faq.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingFaq) {
      return sendErrorResponse(404, "FAQ not found");
    }

    await prisma.faq.delete({
      where: { id },
    });

    revalidateTag("faqs", { expire: 0 });

    return sendSuccessResponse(
      200,
      "FAQ deleted successfully"
    );
  } catch (error) {
    console.error("Error deleting FAQ:", error);

    return sendErrorResponse(
      500,
      "Failed to delete FAQ"
    );
  }
}