import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";

const prisma = new PrismaClient();

// Validate URL format
function isValidUrl(urlString: string): boolean {
  try {
    new URL(urlString);
    return true;
  } catch {
    return false;
  }
}

// Validate code format: [A-Za-z0-9]{6,8}
function isValidCode(code: string): boolean {
  return /^[A-Za-z0-9]{6,8}$/.test(code);
}

// Generate a random code if not provided
function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, code: customCode } = body;

    // Validate URL
    if (!url || !isValidUrl(url)) {
      return Response.json(
        { error: "Invalid URL format" },
        { status: 400 }
      );
    }

    let code = customCode;

    if (code) {
      // Validate custom code format
      if (!isValidCode(code)) {
        return Response.json(
          { error: "Code must be 6-8 alphanumeric characters" },
          { status: 400 }
        );
      }

      // Check if code already exists
      const existing = await prisma.link.findUnique({
        where: { code },
      });

      if (existing) {
        return Response.json(
          { error: "Code already exists" },
          { status: 409 }
        );
      }
    } else {
      // Generate unique code
      let attempts = 0;
      while (attempts < 10) {
        code = generateCode();
        const existing = await prisma.link.findUnique({
          where: { code },
        });
        if (!existing) break;
        attempts++;
      }

      if (attempts === 10) {
        return Response.json(
          { error: "Failed to generate unique code" },
          { status: 500 }
        );
      }
    }

    // Create link
    const link = await prisma.link.create({
      data: {
        code,
        targetUrl: url,
      },
    });

    return Response.json(link, { status: 201 });
  } catch (error) {
    console.error("Error creating link:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const links = await prisma.link.findMany({
      orderBy: { createdAt: "desc" },
    });
    return Response.json(links);
  } catch (error) {
    console.error("Error fetching links:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
