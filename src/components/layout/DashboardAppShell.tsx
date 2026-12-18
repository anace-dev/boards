"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Menu,
  X,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  FolderPlus,
  Plus,
  LogOut,
  ChevronDown,
  Layers,
  Shield,
  Check,
  Users,
  UserCheck,
  Settings,
} from "lucide-react";
import { BrandLogo } from "../ui/BrandLogo";
import { ThemeToggle } from "../ui/ThemeToggle";
import { CommandPalette } from "../ui/CommandPalette";
import { useBrand } from "../providers/BrandingProvider";
import { FolderTree, FolderNode } from "../dashboard/FolderTree";
import { CreateBoardModal } from "../dashboard/CreateBoardModal";
import { ManageTeamModal } from "../dashboard/ManageTeamModal";
import { UserManagementModal } from "../dashboard/UserManagementModal";
import { BTN_PRIMARY, BTN_GHOST, INPUT, LABEL, MODAL_BACKDROP, MODAL_PANEL } from "@/lib/ui";

interface DashboardAppShellProps {
  children: React.ReactNode;
  currentWorkspace: {
    id: string;
    name: string;
    slug: string;
  };
  workspaces: Array<{
    id: string;
    name: string;
    slug: string;
    role: string;
  }>;
  folders: FolderNode[];
  flatFolders: Array<{ id: string; name: string }>;
  boardsForSearch: Array<{ id: string; title: string; folderName?: string | null }>;
  userRole: string;
}

export function DashboardAppShell({
  children,
  currentWorkspace,
  workspaces,
  folders,
  flatFolders,
  boardsForSearch,
  userRole,
}: DashboardAppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { fullName: brandFullName } = useBrand();
  const { data: session } = useSession();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const [workspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [creatingWorkspace, setCreatingWorkspace] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);

  const canEdit = userRole !== "VIEWER";
  const isAllBoardsActive = pathname === `/${currentWorkspace.slug}`;

  // Global Ctrl/Cmd + K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    setCreatingFolder(true);
    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newFolderName.trim(),
          workspaceId: currentWorkspace.id,
        }),
      });
      if (res.ok) {
        setNewFolderName("");
        setShowCreateFolder(false);
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;
    setCreatingWorkspace(true);
    try {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newWorkspaceName.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.slug) {
        setNewWorkspaceName("");
        setShowCreateWorkspace(false);
        router.push(`/${data.slug}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingWorkspace(false);
    }
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full justify-between select-none">
      <div className="flex flex-col flex-1 min-h-0">
        {/* Workspace Switcher */}
        <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 relative">
          <button
            type="button"
            onClick={() => setWorkspaceDropdownOpen(!workspaceDropdownOpen)}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1B19] hover:border-zinc-300 dark:hover:border-zinc-700 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-sm bg-accent text-accent-ink flex items-center justify-center font-mono font-semibold text-xs shrink-0">
                {currentWorkspace.name[0]?.toUpperCase() || "W"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-50 truncate">
                  {currentWorkspace.name}
                </p>
                <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                  <Shield className="w-2.5 h-2.5 text-accent" />
                  <span className="uppercase">{userRole}</span>
                </div>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0 ml-1" />
          </button>

          {workspaceDropdownOpen && (
            <div className="absolute top-[60px] left-3 right-3 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-md shadow-lg py-1 z-40 text-xs">
              <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Workspaces
              </div>
              <div className="max-h-48 overflow-y-auto">
                {workspaces.map((w) => (
                  <Link
                    key={w.id}
                    href={`/${w.slug}`}
                    onClick={() => {
                      setWorkspaceDropdownOpen(false);
                      if (isMobile) setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-between px-2.5 py-1.5 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <span className="truncate">{w.name}</span>
                    {w.id === currentWorkspace.id && (
                      <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                    )}
                  </Link>
                ))}
              </div>
              <div className="border-t border-zinc-200 dark:border-zinc-800 mt-1 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceDropdownOpen(false);
                    setShowCreateWorkspace(true);
                  }}
                  className="w-full px-2.5 py-1.5 text-accent hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-1.5 cursor-pointer font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Workspace</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* New Board Primary CTA */}
        {canEdit && (
          <div className="p-3 pb-2">
            <CreateBoardModal
              workspaceId={currentWorkspace.id}
              folders={flatFolders}
              triggerClassName={`w-full h-8 ${BTN_PRIMARY}`}
              buttonLabel="New Board"
            />
          </div>
        )}

        {/* Primary Nav */}
        <nav className="px-2 py-1.5 space-y-0.5" aria-label="Workspace navigation">
          <Link
            href={`/${currentWorkspace.slug}`}
            onClick={() => isMobile && setMobileMenuOpen(false)}
            className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs transition-colors ${
              isAllBoardsActive
                ? "border-l-2 border-accent bg-white dark:bg-[#1C1B19] text-zinc-900 dark:text-zinc-50 font-semibold"
                : "border-l-2 border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50"
            }`}
          >
            <Layers className={`w-3.5 h-3.5 shrink-0 ${isAllBoardsActive ? "text-accent" : "text-zinc-400"}`} />
            <span className="truncate">All Workspace Boards</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setShowTeamModal(true);
              if (isMobile) setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded border-l-2 border-transparent text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer text-left"
          >
            <Users className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">Team & Members</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowUserModal(true);
              if (isMobile) setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded border-l-2 border-transparent text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer text-left"
          >
            <UserCheck className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">Manage Users</span>
          </button>
        </nav>

        {/* Folders Tree */}
        <div className="flex-1 min-h-0 px-2 py-2 flex flex-col border-t border-zinc-200/70 dark:border-zinc-800/70 mt-1">
          <div className="flex items-center justify-between px-2 mb-1.5">
            <span className={LABEL}>Folders</span>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowCreateFolder(true)}
                title="Create Folder"
                aria-label="Create Folder"
                className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 rounded transition-colors cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {showCreateFolder && (
            <form onSubmit={handleCreateFolder} className="mb-2 px-1">
              <div className="flex items-center gap-1 bg-white dark:bg-[#1C1B19] p-1 rounded border border-accent">
                <input
                  type="text"
                  autoFocus
                  placeholder="Folder name..."
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full bg-transparent px-1.5 py-0.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none placeholder:text-zinc-400"
                />
                <button
                  type="submit"
                  disabled={creatingFolder}
                  className="px-2 py-0.5 bg-accent text-accent-ink rounded-sm text-[11px] font-semibold cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateFolder(false)}
                  aria-label="Cancel folder creation"
                  className="px-1 py-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </form>
          )}

          <div className="flex-1 overflow-y-auto pr-0.5">
            <FolderTree
              workspaceSlug={currentWorkspace.slug}
              folders={folders}
              canEdit={canEdit}
            />
          </div>
        </div>
      </div>

      {/* User Session Footer */}
      <div className="p-2.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center font-mono font-semibold text-xs text-zinc-700 dark:text-zinc-200 shrink-0">
            {session?.user?.name?.[0]?.toUpperCase() ||
              session?.user?.email?.[0]?.toUpperCase() ||
              "U"}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {session?.user?.name || "User"}
            </p>
            <p className="text-[10px] font-mono text-zinc-500 truncate">
              {session?.user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <Link
            href="/settings"
            title="Settings & Platform Management"
            aria-label="Settings & Platform Management"
            className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 rounded transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-1.5 text-zinc-500 hover:text-bad hover:bg-zinc-200/60 dark:hover:bg-zinc-800 rounded transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] dark:bg-[#141312] text-zinc-900 dark:text-zinc-100">
      {/* Sticky 48px Header */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#141312]">
        <div className="h-12 w-full px-4 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-1.5 -ml-1.5 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>

          <Link href={`/${currentWorkspace.slug}`} className="shrink-0">
            <BrandLogo />
          </Link>

          {/* Desktop Top Nav */}
          <nav className="hidden xl:flex items-center h-full ml-4 gap-1" aria-label="Primary">
            <Link
              href={`/${currentWorkspace.slug}`}
              className="relative h-full px-2.5 flex items-center text-xs font-medium text-zinc-900 dark:text-zinc-50"
            >
              <span>Workspace</span>
              <span className="absolute left-2.5 right-2.5 -bottom-px h-0.5 bg-accent" />
            </Link>
          </nav>

          <div className="flex-1" />

          {/* Ctrl/Cmd + K Search Trigger */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            aria-label="Search boards and commands"
            className="h-8 w-8 sm:w-56 px-2 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] hover:border-zinc-400 dark:hover:border-zinc-600 flex items-center justify-center sm:justify-between gap-2 text-xs text-zinc-500 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline truncate">Search boards...</span>
            </span>
            <kbd className="hidden sm:inline-block px-1 py-0.2 text-[10px] font-mono rounded-sm border border-zinc-200 dark:border-zinc-700 text-zinc-400">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />
        </div>
      </header>

      {/* Body with Contextual Sidebar */}
      <div className="flex-1 flex w-full">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 sticky top-12 h-[calc(100vh-3rem)] border-r border-zinc-200 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#141312] transition-[width] duration-150 ${
            sidebarCollapsed ? "w-10" : "w-60"
          }`}
        >
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center py-2.5 gap-2">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="p-1.5 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col h-full relative">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="absolute top-3.5 right-10 z-10 p-1 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer hidden"
              >
                <PanelLeftClose className="w-3.5 h-3.5" />
              </button>
              {renderSidebarContent(false)}
            </div>
          )}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="w-72 max-w-[85vw] h-full bg-[#F4F3EF] dark:bg-[#141312] border-r border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-12 px-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 rounded cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">{renderSidebarContent(true)}</div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </main>
      </div>

      {/* Minimal 40px Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="w-full px-4 h-10 flex items-center gap-4 text-xs text-zinc-500">
          <span className="font-mono">{brandFullName}</span>
          <span className="font-mono text-[11px] text-zinc-400">
            ~ / {currentWorkspace.slug}
          </span>
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:inline-flex items-center gap-1 font-mono text-[11px] hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? (
              <>
                <PanelLeftOpen className="w-3 h-3" />
                <span>Show rail</span>
              </>
            ) : (
              <>
                <PanelLeftClose className="w-3 h-3" />
                <span>Hide rail</span>
              </>
            )}
          </button>
          <Link
            href="/settings"
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            Settings
          </Link>
        </div>
      </footer>

      {/* Create Workspace Modal */}
      {showCreateWorkspace && (
        <div className={MODAL_BACKDROP} onClick={() => setShowCreateWorkspace(false)}>
          <div
            className={`max-w-sm p-5 ${MODAL_PANEL}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-sm font-semibold">Create New Workspace</h3>
              <button
                type="button"
                onClick={() => setShowCreateWorkspace(false)}
                aria-label="Close modal"
                className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateWorkspace} className="space-y-4">
              <div className="space-y-1.5">
                <label className={`block ${LABEL}`}>Workspace Name</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Design Team, Platform Engineering"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  className={INPUT}
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreateWorkspace(false)}
                  className={BTN_GHOST}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingWorkspace}
                  className={BTN_PRIMARY}
                >
                  Create Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Command Palette (Ctrl/Cmd + K) */}
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        workspaces={workspaces}
        folders={flatFolders}
        boards={boardsForSearch}
        currentWorkspaceSlug={currentWorkspace.slug}
      />

      {/* Team & User Modals */}
      <ManageTeamModal
        workspaceId={currentWorkspace.id}
        workspaceName={currentWorkspace.name}
        isOpen={showTeamModal}
        onClose={() => setShowTeamModal(false)}
        currentUserRole={userRole}
      />
      <UserManagementModal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
      />
    </div>
  );
}
