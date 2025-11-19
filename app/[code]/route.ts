import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const link = await prisma.link.findUnique({
      where: { code },
    });

    if (!link) {
      return Response.json(
        { error: "Link not found" },
        { status: 404 }
      );
    }

    // Fire and forget: increment click count in the background
    // This doesn't block the redirect response
    prisma.link.update({
      where: { code },
      data: {
        totalClicks: { increment: 1 },
        lastClickedAt: new Date(),
      },
    }).catch((error) => {
      console.error("Error updating click count:", error);
    });

    // Return 302 redirect immediately without waiting for update
    return Response.redirect(link.targetUrl, 302);
  } catch (error) {
    console.error("Error handling redirect:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
