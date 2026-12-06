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

// Get all FAQs
export async function GET(req: NextRequest) {
  await connection();

  try {
    const session = await authenticate();

    if (!session) {
      return sendErrorResponse(401, "Unauthorized");
    }

    const faqs = await prisma.faq.findMany({
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
      include: {
        product: true,
        category: true,
      },
    });

    return sendSuccessResponse(
      200,
      "FAQs retrieved successfully",
      faqs
    );
  } catch (error) {
    console.error("Error retrieving FAQs:", error);

    return sendErrorResponse(
      500,
      "Failed to retrieve FAQs"
    );
  }
}

// Create a new FAQ
export async function POST(req: NextRequest) {
  try {
    const session = await authenticate();

    if (!session) {
      return sendErrorResponse(401, "Unauthorized");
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

    // Check whether the selected product exists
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

    // Check whether the selected category exists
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

    const faq = await prisma.faq.create({
      data,
    });

    revalidateTag("faqs", { expire: 0 });

    return sendSuccessResponse(
      201,
      "FAQ created successfully",
      faq
    );
  } catch (error) {
    console.error("Error creating FAQ:", error);

    return sendErrorResponse(
      500,
      "Failed to create FAQ"
    );
  }
}