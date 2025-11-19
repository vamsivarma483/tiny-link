import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";

const prisma = new PrismaClient();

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

    return Response.json(link);
  } catch (error) {
    console.error("Error fetching link:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    await prisma.link.delete({
      where: { code },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error deleting link:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
