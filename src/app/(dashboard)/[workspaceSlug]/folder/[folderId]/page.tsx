import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { BoardCard } from "@/components/dashboard/BoardCard";
import { CreateBoardModal } from "@/components/dashboard/CreateBoardModal";
import { Folder as FolderIcon, Layout, Layers } from "lucide-react";

interface FolderPageProps {
  params: Promise<{
    workspaceSlug: string;
    folderId: string;
  }>;
}

export default async function FolderPage({ params }: FolderPageProps) {
  const { workspaceSlug, folderId } = await params;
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

  const folder = await db.folder.findUnique({
    where: { id: folderId },
    include: {
      parent: true,
      children: {
        include: {
          _count: {
            select: { boards: true, children: true },
          },
        },
        orderBy: { name: "asc" },
      },
      boards: {
        include: {
          folder: { select: { id: true, name: true } },
          creator: { select: { id: true, name: true, email: true } },
        },
        orderBy: { updatedAt: "desc" },
      },
    },
  });

  if (!folder || folder.workspaceId !== workspace.id) {
    notFound();
  }

  const allFoldersForSelect = await db.folder.findMany({
    where: { workspaceId: workspace.id },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="w-full space-y-8">
      {/* Header Section with Terminal Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-500 flex-wrap">
            <span>~</span>
            <span>/</span>
            <Link
              href={`/${workspace.slug}`}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              {workspace.slug}
            </Link>
            {folder.parent && (
              <>
                <span>/</span>
                <Link
                  href={`/${workspace.slug}/folder/${folder.parent.id}`}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                >
                  {folder.parent.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-zinc-900 dark:text-zinc-100 font-medium">
              {folder.name}
            </span>
          </div>

          <div className="flex items-center gap-2.5 mt-1.5">
            <FolderIcon className="w-5 h-5 text-accent shrink-0" />
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
              {folder.name}
            </h1>
            <span className="font-mono text-sm text-zinc-400">
              {folder.boards.length}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Folder in {workspace.name} • {folder.boards.length} board
            {folder.boards.length !== 1 ? "s" : ""}
          </p>
        </div>

        {canEdit && (
          <CreateBoardModal
            workspaceId={workspace.id}
            defaultFolderId={folder.id}
            folders={allFoldersForSelect}
            buttonLabel="New Board in Folder"
          />
        )}
      </div>

      {/* Sub-folders */}
      {folder.children.length > 0 && (
        <section className="space-y-3">
          <div className="border-b border-zinc-200 dark:border-zinc-800 pb-2">
            <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
              <FolderIcon className="w-3.5 h-3.5 text-accent" />
              <span>Sub-folders</span>
              <span className="text-zinc-400">{folder.children.length}</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {folder.children.map((sub) => (
              <Link
                key={sub.id}
                href={`/${workspace.slug}/folder/${sub.id}`}
                className="group p-3 rounded-lg bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors flex items-center gap-2.5 min-w-0"
              >
                <div className="w-7 h-7 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 group-hover:text-accent flex items-center justify-center transition-colors shrink-0">
                  <FolderIcon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-accent truncate transition-colors">
                    {sub.name}
                  </p>
                  <p className="text-[11px] font-mono text-zinc-500">
                    {sub._count.boards} board{sub._count.boards !== 1 ? "s" : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Boards inside folder */}
      <section className="space-y-4">
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-2">
          <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-accent" />
            <span>Boards</span>
            <span className="text-zinc-400">{folder.boards.length}</span>
          </h2>
        </div>

        {folder.boards.length === 0 ? (
          <div className="p-10 text-center rounded-lg border-2 border-dashed border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-[#1C1B19]/50">
            <div className="w-10 h-10 mx-auto mb-3 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1B19] flex items-center justify-center text-accent">
              <Layout className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
              This folder is empty
            </h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto mb-4">
              Create a board inside this folder to start collaborating.
            </p>
            {canEdit && (
              <CreateBoardModal
                workspaceId={workspace.id}
                defaultFolderId={folder.id}
                folders={allFoldersForSelect}
                buttonLabel="Create Board in Folder"
              />
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {folder.boards.map((b) => (
              <BoardCard
                key={b.id}
                board={b}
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
