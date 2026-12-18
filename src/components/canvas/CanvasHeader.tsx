"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Check,
  Loader2,
  AlertCircle,
  Download,
  Share2,
  Folder,
  Shield,
  Edit2,
  Database,
  Library,
  Upload,
  Github,
} from "lucide-react";
import { parseBoardFile } from "@/lib/board-importer";
import { ShareBoardModal } from "./ShareBoardModal";
import { ThemeToggle } from "../ui/ThemeToggle";
import { BTN_PRIMARY, BTN_GHOST } from "@/lib/ui";

export type SaveStatus = "saved" | "saving" | "unsaved" | "error";

interface CanvasHeaderProps {
  board: {
    id: string;
    title: string;
    workspace: {
      id: string;
      name: string;
      slug: string;
    };
    folder?: {
      id: string;
      name: string;
    } | null;
  };
  saveStatus: SaveStatus;
  canEdit: boolean;
  userRole?: string;
  onExport?: (format: "png" | "svg" | "json") => void;
  onTitleChange?: (newTitle: string) => void;
  onOpenERDModal?: () => void;
  onOpenLibraries?: () => void;
  onImportScene?: (elements: any[], appState?: any, files?: any) => void;
}

export function CanvasHeader({
  board,
  saveStatus,
  canEdit,
  userRole = "EDITOR",
  onExport,
  onTitleChange,
  onOpenERDModal,
  onOpenLibraries,
  onImportScene,
}: CanvasHeaderProps) {
  const router = useRouter();
  const [title, setTitle] = useState(board.title);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [pushingToGithub, setPushingToGithub] = useState(false);
  const [githubStatus, setGithubStatus] = useState<string | null>(null);
  const [githubOAuthEnabled, setGithubOAuthEnabled] = useState(false);
  const importFileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    fetch("/api/auth/providers-status")
      .then((res) => res.json())
      .then((data) => setGithubOAuthEnabled(Boolean(data?.github)))
      .catch(() => {});
  }, []);

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBoardFile(text, file.name);
      onImportScene?.(parsed.elements, parsed.appState, parsed.files);
      if (parsed.title && parsed.title !== "Imported Board") {
        setTitle(parsed.title);
      }
    } catch (err: any) {
      alert(err?.message || "Failed to parse board file");
    } finally {
      e.target.value = "";
    }
  };

  const handlePushToGithub = async () => {
    setPushingToGithub(true);
    setGithubStatus(null);
    try {
      const res = await fetch(`/api/boards/${board.id}/github/push`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to commit board to GitHub");
      }
      setGithubStatus("Committed");
      setTimeout(() => setGithubStatus(null), 3500);
    } catch (err: any) {
      alert(err?.message || "Error pushing board to GitHub");
    } finally {
      setPushingToGithub(false);
    }
  };

  const handleTitleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim() || title === board.title) {
      setTitle(board.title);
      setIsEditingTitle(false);
      return;
    }

    try {
      const res = await fetch(`/api/boards/${board.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });
      if (res.ok) {
        setIsEditingTitle(false);
        onTitleChange?.(title.trim());
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      setTitle(board.title);
      setIsEditingTitle(false);
    }
  };

  const backUrl = board.folder
    ? `/${board.workspace.slug}/folder/${board.folder.id}`
    : `/${board.workspace.slug}`;

  return (
    <header className="h-12 bg-[#F4F3EF] dark:bg-[#141312] border-b border-zinc-200 dark:border-zinc-800 px-3 flex items-center justify-between select-none z-40 relative text-zinc-900 dark:text-zinc-100 gap-2">
      {/* Left: Navigation & Terminal Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <Link
          href={backUrl}
          className="px-2 py-1 rounded hover:bg-zinc-200/70 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1 text-xs font-mono shrink-0"
          title="Back to Dashboard"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">~ / {board.workspace.slug}</span>
        </Link>

        {board.folder && (
          <>
            <span className="text-zinc-400 font-mono text-xs hidden md:inline">/</span>
            <Link
              href={`/${board.workspace.slug}/folder/${board.folder.id}`}
              className="hidden md:inline-flex items-center gap-1 text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors truncate max-w-[120px]"
            >
              <Folder className="w-3 h-3 text-accent shrink-0" />
              <span className="truncate">{board.folder.name}</span>
            </Link>
          </>
        )}

        <span className="text-zinc-400 font-mono text-xs">/</span>

        {isEditingTitle && canEdit ? (
          <form onSubmit={handleTitleSubmit} className="flex items-center">
            <input
              type="text"
              value={title}
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => handleTitleSubmit()}
              className="h-7 px-2 bg-white dark:bg-[#1C1B19] border border-accent rounded text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none w-44"
            />
          </form>
        ) : (
          <button
            type="button"
            disabled={!canEdit}
            onClick={() => setIsEditingTitle(true)}
            className="group flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-50 hover:text-accent transition-colors truncate max-w-[180px] sm:max-w-[240px] cursor-pointer disabled:cursor-default"
            title={canEdit ? "Click to rename board" : board.title}
          >
            <span className="truncate">{title}</span>
            {canEdit && (
              <Edit2 className="w-3 h-3 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
            )}
          </button>
        )}
      </div>

      {/* Center: Save Status Telemetry Pill */}
      <div className="hidden lg:flex items-center">
        {saveStatus === "saved" && (
          <span className="flex items-center gap-1.5 text-[11px] font-mono text-ok bg-ok/10 border border-ok/30 px-2 py-0.5 rounded-sm">
            <Check className="w-3 h-3" />
            <span>saved</span>
          </span>
        )}
        {saveStatus === "saving" && (
          <span className="flex items-center gap-1.5 text-[11px] font-mono text-accent bg-accent/10 border border-accent/30 px-2 py-0.5 rounded-sm">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>saving...</span>
          </span>
        )}
        {saveStatus === "unsaved" && (
          <span className="flex items-center gap-1.5 text-[11px] font-mono text-warn bg-warn/10 border border-warn/30 px-2 py-0.5 rounded-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-warn" />
            <span>unsaved</span>
          </span>
        )}
        {saveStatus === "error" && (
          <span className="flex items-center gap-1.5 text-[11px] font-mono text-bad bg-bad/10 border border-bad/30 px-2 py-0.5 rounded-sm">
            <AlertCircle className="w-3 h-3" />
            <span>save error</span>
          </span>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="hidden xl:flex items-center gap-1 px-2 py-1 rounded-sm bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 text-zinc-500 text-[10px] font-mono uppercase">
          <Shield className="w-3 h-3 text-accent" />
          <span>{userRole}</span>
        </div>

        <input
          ref={importFileInputRef}
          type="file"
          accept=".excalidraw,.json"
          onChange={handleFileImport}
          className="hidden"
        />

        <button
          type="button"
          onClick={onOpenLibraries}
          className={BTN_GHOST}
          title="Global Libraries & Icons"
        >
          <Library className="w-3.5 h-3.5 text-accent" />
          <span className="hidden md:inline">Libraries</span>
        </button>

        {canEdit && (
          <button
            type="button"
            onClick={onOpenERDModal}
            className={BTN_GHOST}
            title="Database ERD Visualization"
          >
            <Database className="w-3.5 h-3.5 text-accent" />
            <span className="hidden md:inline">ERD</span>
          </button>
        )}

        {canEdit && (
          <button
            type="button"
            onClick={() => importFileInputRef.current?.click()}
            className={BTN_GHOST}
            title="Import .excalidraw file into current canvas"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden xl:inline">Import</span>
          </button>
        )}

        {canEdit && (
          <button
            type="button"
            onClick={handlePushToGithub}
            disabled={pushingToGithub || !githubOAuthEnabled}
            className={
              githubStatus
                ? "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-ok/30 bg-ok/10 text-ok text-xs font-mono font-medium cursor-pointer"
                : BTN_GHOST
            }
            title={
              githubOAuthEnabled
                ? "Commit board to workspace's GitHub repository"
                : "GitHub Sync disabled — enable GitHub OAuth in Admin Settings → OAuth & SSO"
            }
          >
            {pushingToGithub ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : githubStatus ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Github className="w-3.5 h-3.5 text-zinc-400" />
            )}
            <span className="hidden xl:inline">{githubStatus || "Push GitHub"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowShareModal(true)}
          className={BTN_PRIMARY}
          title="Share Board"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Share</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowExportMenu(!showExportMenu)}
            className={BTN_GHOST}
            title="Export Canvas"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {showExportMenu && (
            <div
              className="absolute right-0 mt-1.5 w-44 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-md shadow-lg py-1 z-50 text-xs"
              onClick={() => setShowExportMenu(false)}
            >
              <button
                type="button"
                onClick={() => onExport?.("png")}
                className="w-full px-3 py-1.5 text-left text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
              >
                <span>Export PNG</span>
                <span className="text-[10px] font-mono text-zinc-400">.png</span>
              </button>
              <button
                type="button"
                onClick={() => onExport?.("svg")}
                className="w-full px-3 py-1.5 text-left text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
              >
                <span>Export SVG</span>
                <span className="text-[10px] font-mono text-zinc-400">.svg</span>
              </button>
              <button
                type="button"
                onClick={() => onExport?.("json")}
                className="w-full px-3 py-1.5 text-left text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
              >
                <span>Excalidraw JSON</span>
                <span className="text-[10px] font-mono text-zinc-400">.excalidraw</span>
              </button>
            </div>
          )}
        </div>

        <ThemeToggle />
      </div>

      <ShareBoardModal
        boardId={board.id}
        boardTitle={title}
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        canManage={canEdit}
      />
    </header>
  );
}
