import { existsSync } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/ensure-db";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const cwd = process.cwd();
  const dbPath = path.join(cwd, "prisma", "dev.db");

  try {
    await ensureDatabaseReady();
    const propertyCount = await prisma.property.count();
    return NextResponse.json({
      ok: true,
      cwd,
      dbExists: existsSync(dbPath),
      hasDbUrlEnv: Boolean(process.env.DATABASE_URL),
      propertyCount,
    });
  } catch (error) {
    const err = error as { name?: string; code?: string; message?: string };
    return NextResponse.json(
      {
        ok: false,
        cwd,
        dbExists: existsSync(dbPath),
        hasDbUrlEnv: Boolean(process.env.DATABASE_URL),
        errorName: err?.name ?? "Error",
        errorCode: err?.code ?? null,
        errorMessage: err?.message ?? String(error),
      },
      { status: 500 }
    );
  }
}
