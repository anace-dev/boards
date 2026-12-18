import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  getBuiltInLibraryPresets,
  parseExcalidrawLib,
  GlobalLibraryPackage,
} from "@/lib/default-libraries";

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
 * GET /api/libraries
 * Accessible by any user to load active global libraries into their Excalidraw canvas
 */
export async function GET() {
  try {
    let setting = await db.systemSetting.findUnique({
      where: { id: "global" },
    });

    let libraries: GlobalLibraryPackage[] = [];

    if (setting && Array.isArray(setting.globalLibraries)) {
      libraries = setting.globalLibraries as unknown as GlobalLibraryPackage[];
    }

    // If no global libraries configured yet, auto-initialize with built-in presets
    if (!libraries || libraries.length === 0) {
      const presets = getBuiltInLibraryPresets();
      libraries = presets;

      await db.systemSetting.upsert({
        where: { id: "global" },
        update: {
          globalLibraries: presets as any,
        },
        create: {
          id: "global",
          globalLibraries: presets as any,
        },
      });
    }

    // Extract all items from enabled libraries to directly feed Excalidraw
    const enabledLibraries = libraries.filter((lib) => lib.enabled !== false);
    const allLibraryItems = enabledLibraries.flatMap((lib) => lib.libraryItems || []);

    return NextResponse.json({
      success: true,
      libraries,
      enabledCount: enabledLibraries.length,
      totalItems: allLibraryItems.length,
      allLibraryItems,
    });
  } catch (error: any) {
    console.error("Failed to fetch global libraries:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load libraries" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/libraries
 * Admin only: Upload a new .excalidrawlib file or install a curated preset
 */
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();

    let setting = await db.systemSetting.findUnique({
      where: { id: "global" },
    });

    let currentLibs: GlobalLibraryPackage[] = [];
    if (setting && Array.isArray(setting.globalLibraries)) {
      currentLibs = setting.globalLibraries as unknown as GlobalLibraryPackage[];
    }

    let newPackage: GlobalLibraryPackage | null = null;

    // Case 1: Install built-in preset
    if (body.action === "install_preset") {
      const presets = getBuiltInLibraryPresets();
      const targetPreset = presets.find((p) => p.id === body.presetId);
      if (!targetPreset) {
        return NextResponse.json({ error: "Preset not found" }, { status: 404 });
      }

      // Check if already installed
      const existsIndex = currentLibs.findIndex((l) => l.id === targetPreset.id);
      if (existsIndex >= 0) {
        // Re-enable and update
        currentLibs[existsIndex] = {
          ...targetPreset,
          enabled: true,
          updatedAt: new Date().toISOString(),
        };
        newPackage = currentLibs[existsIndex];
      } else {
        newPackage = targetPreset;
        currentLibs.push(newPackage);
      }
    }
    // Case 2: Upload custom .excalidrawlib file content
    else if (body.fileContent) {
      newPackage = parseExcalidrawLib(body.fileContent, body.name || "Custom Icon Library");
      currentLibs.push(newPackage);
    }
    // Case 3: Direct JSON package payload
    else if (body.libraryPackage) {
      newPackage = body.libraryPackage;
      currentLibs.push(newPackage!);
    } else {
      return NextResponse.json(
        { error: "Invalid payload. Provide 'action' or 'fileContent'." },
        { status: 400 }
      );
    }

    // Persist to PostgreSQL
    await db.systemSetting.upsert({
      where: { id: "global" },
      update: {
        globalLibraries: currentLibs as any,
      },
      create: {
        id: "global",
        globalLibraries: currentLibs as any,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Library "${newPackage?.name}" successfully added!`,
      package: newPackage,
      totalLibraries: currentLibs.length,
    });
  } catch (error: any) {
    console.error("Failed to add global library:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process library file" },
      { status: 500 }
    );
  }
}
