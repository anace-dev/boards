import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSetupStatus } from "@/lib/setup";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const setupStatus = await getSetupStatus();
  const user = await getCurrentUser();

  // First-access flow: if no admin exists yet (or unauthenticated before setup is finished), go to /setup
  if (setupStatus.needsSetup && (!user?.id || !setupStatus.hasAdmin)) {
    redirect("/setup");
  }

  if (!user || !user.email) {
    redirect("/login");
  }

  // Guard against stale JWT session cookies (e.g., after DB reset or user deletion)
  const dbUser = await db.user.findUnique({
    where: { id: user.id },
    select: { id: true },
  });
  if (!dbUser) {
    redirect("/login");
  }

  // Find user's first workspace or one they are a member of
  const membership = await db.workspaceMember.findFirst({
    where: { userId: user.id },
    include: {
      workspace: true,
    },
    orderBy: {
      workspace: {
        createdAt: "asc",
      },
    },
  });

  if (membership?.workspace) {
    redirect(`/${membership.workspace.slug}`);
  }

  // If user doesn't have a workspace yet, create a default "Personal Workspace"
  const defaultSlug = `personal-${user.id.slice(0, 6)}`;
  const newWorkspace = await db.workspace.create({
    data: {
      name: "Personal Workspace",
      slug: defaultSlug,
      members: {
        create: {
          userId: user.id,
          role: "OWNER",
        },
      },
    },
  });

  redirect(`/${newWorkspace.slug}`);
}
