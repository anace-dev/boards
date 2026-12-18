import NextAuth from "next-auth";
import { NextRequest } from "next/server";
import { getAuthOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function handleAuth(
  req: NextRequest,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const params = await context.params;
  const options = await getAuthOptions();
  return NextAuth(req, { params }, options);
}

export { handleAuth as GET, handleAuth as POST };
