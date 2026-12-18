import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardAppShell } from "@/components/layout/DashboardAppShell";
import { FolderNode } from "@/components/dashboard/FolderTree";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{
    workspaceSlug: string;
  }>;
}

export default async function DashboardLayout({
  children,
  params,
}: LayoutProps) {
  const { workspaceSlug } = await params;
  const user = await getCurrentUser();
  if (!user || !user.email) {
    redirect("/login");
  }

  const workspace = await db.workspace.findUnique({
    where: { slug: workspaceSlug },
    include: {
      members: {
        where: { userId: user.id },
      },
    },
  });

  if (!workspace || workspace.members.length === 0) {
    const firstMembership = await db.workspaceMember.findFirst({
      where: { userId: user.id },
      include: { workspace: true },
    });

    if (firstMembership?.workspace) {
      redirect(`/${firstMembership.workspace.slug}`);
    } else {
      redirect("/");
    }
  }

  const userRole = workspace.members[0].role;

  const allMemberships = await db.workspaceMember.findMany({
    where: { userId: user.id },
    include: { workspace: true },
    orderBy: { workspace: { name: "asc" } },
  });

  const workspaces = allMemberships.map((m) => ({
    id: m.workspace.id,
    name: m.workspace.name,
    slug: m.workspace.slug,
    role: m.role,
  }));

  const allFolders = await db.folder.findMany({
    where: { workspaceId: workspace.id },
    include: {
      _count: {
        select: { boards: true, children: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const folderMap = new Map<string, FolderNode>();
  allFolders.forEach((f) => {
    folderMap.set(f.id, { ...f, children: [] });
  });

  const rootFolders: FolderNode[] = [];
  allFolders.forEach((f) => {
    const node = folderMap.get(f.id)!;
    if (f.parentId && folderMap.has(f.parentId)) {
      folderMap.get(f.parentId)!.children!.push(node);
    } else {
      rootFolders.push(node);
    }
  });

  const flatFolders = allFolders.map((f) => ({ id: f.id, name: f.name }));

  const workspaceBoards = await db.board.findMany({
    where: { workspaceId: workspace.id },
    select: {
      id: true,
      title: true,
      folder: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  const boardsForSearch = workspaceBoards.map((b) => ({
    id: b.id,
    title: b.title,
    folderName: b.folder?.name || null,
  }));

  return (
    <DashboardAppShell
      currentWorkspace={{
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
      }}
      workspaces={workspaces}
      folders={rootFolders}
      flatFolders={flatFolders}
      boardsForSearch={boardsForSearch}
      userRole={userRole}
    >
      {children}
    </DashboardAppShell>
  );
}
