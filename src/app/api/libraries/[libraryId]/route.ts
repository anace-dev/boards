import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { GlobalLibraryPackage } from "@/lib/default-libraries";

// Helper: Ensure user is platform admin
async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user?.id) return { error: "Unauthorized", status: 401 };

  const dbUser = await db.user.findUnique({
    where: { id: user.id },
    select: { isPlatformAdmin: true },
  });

  if (!dbUser?.isPlatformAdmin) {
    return { error: "Forbidden: Platform Administrator access required", status: 403 };
  }

  return { user };
}

/**
 * PATCH /api/libraries/[libraryId]
 * Toggle enabled state or update name/description
 */
export async function PATCH(
  req: Request,
  context: { params: Promise<{ libraryId: string }> }
) {
  const params = await context.params;
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { libraryId } = params;
    const body = await req.json();

    const setting = await db.systemSetting.findUnique({
      where: { id: "global" },
    });

    if (!setting || !Array.isArray(setting.globalLibraries)) {
      return NextResponse.json({ error: "No libraries found" }, { status: 404 });
    }

    let libs = setting.globalLibraries as unknown as GlobalLibraryPackage[];
    const index = libs.findIndex((l) => l.id === libraryId);

    if (index === -1) {
      return NextResponse.json({ error: "Library not found" }, { status: 404 });
    }

    libs[index] = {
      ...libs[index],
      enabled: body.enabled !== undefined ? !!body.enabled : libs[index].enabled,
      name: body.name || libs[index].name,
      description: body.description || libs[index].description,
      updatedAt: new Date().toISOString(),
    };

    await db.systemSetting.update({
      where: { id: "global" },
      data: {
        globalLibraries: libs as any,
      },
    });

    return NextResponse.json({
      success: true,
      library: libs[index],
    });
  } catch (error: any) {
    console.error("Failed to update library:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update library" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/libraries/[libraryId]
 * Remove global library package
 */
export async function DELETE(
  req: Request,
  context: { params: Promise<{ libraryId: string }> }
) {
  const params = await context.params;
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { libraryId } = params;

    const setting = await db.systemSetting.findUnique({
      where: { id: "global" },
    });

    if (!setting || !Array.isArray(setting.globalLibraries)) {
      return NextResponse.json({ error: "No libraries found" }, { status: 404 });
    }

    let libs = setting.globalLibraries as unknown as GlobalLibraryPackage[];
    const updatedLibs = libs.filter((l) => l.id !== libraryId);

    await db.systemSetting.update({
      where: { id: "global" },
      data: {
        globalLibraries: updatedLibs as any,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Library removed successfully",
      remainingCount: updatedLibs.length,
    });
  } catch (error: any) {
    console.error("Failed to delete library:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete library" },
      { status: 500 }
    );
  }
}
