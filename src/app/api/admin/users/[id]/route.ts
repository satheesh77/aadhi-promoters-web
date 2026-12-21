import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentAdmin,
  isPrimaryAdmin,
  PRIMARY_ADMIN_EMAIL,
} from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }
    if (!isPrimaryAdmin(admin)) {
      return NextResponse.json(
        { error: "Only the main administrator can remove users." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const target = await prisma.adminUser.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (
      target.id === admin.id ||
      target.email.toLowerCase() === PRIMARY_ADMIN_EMAIL ||
      target.role === "Primary Admin"
    ) {
      return NextResponse.json(
        { error: "The main administrator account cannot be removed." },
        { status: 403 }
      );
    }

    await prisma.adminUser.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to remove user." },
      { status: 500 }
    );
  }
}
