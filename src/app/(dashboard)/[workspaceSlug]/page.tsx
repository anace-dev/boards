import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getOAuthConfig } from "@/lib/oauth-config";
import { db } from "@/lib/db";
import { BoardCard } from "@/components/dashboard/BoardCard";
import { CreateBoardModal } from "@/components/dashboard/CreateBoardModal";
import { WorkspaceHeaderActions } from "@/components/dashboard/WorkspaceHeaderActions";
import { Folder as FolderIcon, Layout, Layers } from "lucide-react";

interface PageProps {
  params: Promise<{
    workspaceSlug: string;
  }>;
}

export default async function WorkspaceDashboardPage({ params }: PageProps) {
  const { workspaceSlug } = await params;
  const user = await getCurrentUser();
  if (!user?.id) redirect("/login");

  const workspace = await db.workspace.findUnique({
    where: { slug: workspaceSlug },
    include: {
      members: { where: { userId: user.id } },
    },
  });

  if (!workspace || workspace.members.length === 0) {
    notFound();
  }

  const userRole = workspace.members[0].role;
  const canEdit = userRole !== "VIEWER";

  const boards = await db.board.findMany({
    where: { workspaceId: workspace.id },
    include: {
      folder: { select: { id: true, name: true } },
      creator: { select: { id: true, name: true, email: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const folders = await db.folder.findMany({
    where: { workspaceId: workspace.id, parentId: null },
    include: {
      _count: {
        select: { boards: true, children: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const [allFoldersForSelect, oauthConfig] = await Promise.all([
    db.folder.findMany({
      where: { workspaceId: workspace.id },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    getOAuthConfig(),
  ]);

  return (
    <div className="w-full space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
        <div className="min-w-0">
          <p className="text-xs font-mono text-zinc-500">
            ~ / {workspace.slug}
          </p>
          <div className="flex items-center gap-2.5 mt-1">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
              {workspace.name}
            </h1>
            <span className="px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-accent/10 text-accent border border-accent/30 uppercase">
              {userRole}
            </span>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Browse and organize your infinite visual canvases and architecture diagrams.
          </p>
        </div>

        <WorkspaceHeaderActions
          workspaceId={workspace.id}
          workspaceName={workspace.name}
          userRole={userRole}
          folders={allFoldersForSelect}
          githubOAuthEnabled={oauthConfig.github.enabled}
        />
      </div>

      {/* Folders Section */}
      {folders.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
            <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
              <FolderIcon className="w-3.5 h-3.5 text-accent" />
              <span>Folders</span>
              <span className="text-zinc-400">{folders.length}</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {folders.map((folder) => (
              <Link
                key={folder.id}
                href={`/${workspace.slug}/folder/${folder.id}`}
                className="group p-3 rounded-lg bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors flex items-center gap-2.5 min-w-0"
              >
                <div className="w-7 h-7 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 group-hover:text-accent flex items-center justify-center transition-colors shrink-0">
                  <FolderIcon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-accent truncate transition-colors">
                    {folder.name}
                  </p>
                  <p className="text-[11px] font-mono text-zinc-500">
                    {folder._count.boards} board{folder._count.boards !== 1 ? "s" : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Boards Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
          <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-accent" />
            <span>All Boards</span>
            <span className="text-zinc-400">{boards.length}</span>
          </h2>
        </div>

        {boards.length === 0 ? (
          <div className="p-10 text-center rounded-lg border-2 border-dashed border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-[#1C1B19]/50">
            <div className="w-10 h-10 mx-auto mb-3 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1B19] flex items-center justify-center text-accent">
              <Layout className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
              No boards created yet
            </h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto mb-4">
              Create your first Excalidraw board in this workspace to start diagramming and collaborating.
            </p>
            {canEdit && (
              <CreateBoardModal
                workspaceId={workspace.id}
                folders={allFoldersForSelect}
                buttonLabel="Create Your First Board"
              />
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {boards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                folders={allFoldersForSelect}
                canEdit={canEdit}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
