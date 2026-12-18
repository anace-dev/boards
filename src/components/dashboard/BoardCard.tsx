"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  MoreVertical,
  Trash2,
  FolderInput,
  Folder as FolderIcon,
  Clock,
  Globe,
  Share2,
  X,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import { ShareBoardModal } from "../canvas/ShareBoardModal";
import { CARD, LABEL, SELECT, BTN_PRIMARY, BTN_GHOST, MODAL_BACKDROP, MODAL_PANEL } from "@/lib/ui";

interface BoardCardProps {
  board: {
    id: string;
    title: string;
    updatedAt: string | Date;
    folder?: { id: string; name: string } | null;
    creator?: { name?: string | null; email: string } | null;
    elements?: any;
    isPublic?: boolean;
  };
  folders?: Array<{ id: string; name: string }>;
  canEdit?: boolean;
  onRefresh?: () => void;
}

export function BoardCard({
  board,
  folders = [],
  canEdit = true,
  onRefresh,
}: BoardCardProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string>(
    board.folder?.id || ""
  );

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete board "${board.title}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/boards/${board.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onRefresh?.();
        router.refresh();
      } else {
        alert("Failed to delete board");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting board");
    } finally {
      setIsDeleting(false);
      setMenuOpen(false);
    }
  };

  const handleMove = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const res = await fetch(`/api/boards/${board.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId: selectedFolderId || null }),
      });
      if (res.ok) {
        setShowMoveModal(false);
        onRefresh?.();
        router.refresh();
      } else {
        alert("Failed to move board");
      }
    } catch (err) {
      console.error(err);
      alert("Error moving board");
    }
  };

  const elementCount = Array.isArray(board.elements) ? board.elements.length : 0;

  return (
    <>
      <div
        className={`group relative overflow-hidden hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors flex flex-col ${CARD}`}
      >
        {/* Preview Surface */}
        <Link
          href={`/board/${board.id}`}
          className="relative h-36 w-full bg-[#F4F3EF] dark:bg-[#141312] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-center p-4 overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-[0.07] dark:opacity-[0.08] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
              backgroundSize: "16px 16px",
            }}
          />

          <div className="flex flex-col items-center gap-1.5 text-zinc-400 group-hover:text-accent transition-colors">
            <div className="w-10 h-10 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1B19] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-mono text-zinc-500">
              {elementCount > 0
                ? `${elementCount} element${elementCount !== 1 ? "s" : ""}`
                : "empty canvas"}
            </span>
          </div>

          {board.folder && (
            <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-sm bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
              <FolderIcon className="w-2.5 h-2.5 text-accent shrink-0" />
              <span className="truncate max-w-[110px]">{board.folder.name}</span>
            </div>
          )}

          {board.isPublic && (
            <div className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded-sm bg-ok/10 border border-ok/30 text-[10px] font-mono font-semibold text-ok flex items-center gap-1">
              <Globe className="w-2.5 h-2.5" />
              <span>PUBLIC</span>
            </div>
          )}
        </Link>

        {/* Card Body */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2 min-w-0">
            <Link
              href={`/board/${board.id}`}
              className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-accent truncate transition-colors"
            >
              {board.title}
            </Link>

            {canEdit && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  aria-label="Board options"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setMenuOpen(!menuOpen);
                  }}
                  className="p-1 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>

                {menuOpen && (
                  <div
                    className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-md shadow-lg py-1 z-20 text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setShowShareModal(true);
                      }}
                      className="w-full px-3 py-1.5 text-left text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-accent" />
                      <span>Share & Public Link</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setShowMoveModal(true);
                      }}
                      className="w-full px-3 py-1.5 text-left text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                    >
                      <FolderInput className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Move to Folder</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="w-full px-3 py-1.5 text-left text-bad hover:bg-bad/10 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Board</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span className="flex items-center gap-1 truncate">
              <Clock className="w-3 h-3 shrink-0" />
              {formatRelativeTime(board.updatedAt)}
            </span>

            {board.creator && (
              <div
                className="w-5 h-5 rounded-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 flex items-center justify-center font-mono font-semibold text-[10px] shrink-0"
                title={board.creator.name || board.creator.email}
              >
                {(board.creator.name || board.creator.email)[0].toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Move to folder modal */}
      {showMoveModal && (
        <div className={MODAL_BACKDROP} onClick={() => setShowMoveModal(false)}>
          <div
            className={`max-w-sm p-5 ${MODAL_PANEL}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-sm font-semibold truncate pr-2">
                Move &ldquo;{board.title}&rdquo;
              </h3>
              <button
                type="button"
                onClick={() => setShowMoveModal(false)}
                aria-label="Close modal"
                className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleMove} className="space-y-4">
              <div className="space-y-1.5">
                <label className={`block ${LABEL}`}>Destination Folder</label>
                <select
                  value={selectedFolderId}
                  onChange={(e) => setSelectedFolderId(e.target.value)}
                  className={`w-full ${SELECT}`}
                >
                  <option value="">(Workspace Root — No Folder)</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowMoveModal(false)}
                  className={BTN_GHOST}
                >
                  Cancel
                </button>
                <button type="submit" className={BTN_PRIMARY}>
                  Move Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Share Board Modal */}
      <ShareBoardModal
        boardId={board.id}
        boardTitle={board.title}
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        canManage={canEdit}
      />
    </>
  );
}
