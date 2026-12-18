import { NextResponse } from "next/server";
import { getSetupStatus } from "@/lib/setup";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const status = await getSetupStatus();
    return NextResponse.json(status);
  } catch (error: any) {
    console.error("Failed to check setup status:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to check setup status" },
      { status: 500 }
    );
  }
}
