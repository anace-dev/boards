import NextAuth from "next-auth";
import { NextRequest } from "next/server";
import { getAuthOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function handleAuth(
  req: NextRequest,
  context: { params: { nextauth: string[] } }
) {
  const options = await getAuthOptions();
  return NextAuth(req, context, options);
}

export { handleAuth as GET, handleAuth as POST };
