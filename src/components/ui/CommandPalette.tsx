"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Layout,
  Folder,
  Settings,
  Layers,
  Sun,
  Moon,
  CornerDownLeft,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

export interface CommandItem {
  id: string;
  label: string;
  section: "Boards" | "Folders" | "Workspaces" | "Actions";
  hint?: string;
  href?: string;
  onSelect?: () => void;
  icon: "board" | "folder" | "workspace" | "settings" | "theme";
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  workspaces: Array<{ id: string; name: string; slug: string }>;
  folders: Array<{ id: string; name: string }>;
  boards: Array<{ id: string; title: string; folderName?: string | null }>;
  currentWorkspaceSlug: string;
}

export function CommandPalette({
  isOpen,
  onClose,
  workspaces,
  folders,
  boards,
  currentWorkspaceSlug,
}: CommandPaletteProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [];

    boards.forEach((b) => {
      items.push({
        id: `board-${b.id}`,
        label: b.title,
        section: "Boards",
        hint: b.folderName ? `~ / ${b.folderName}` : `~ / ${currentWorkspaceSlug}`,
        href: `/board/${b.id}`,
        icon: "board",
      });
    });

    folders.forEach((f) => {
      items.push({
        id: `folder-${f.id}`,
        label: f.name,
        section: "Folders",
        hint: `folder`,
        href: `/${currentWorkspaceSlug}/folder/${f.id}`,
        icon: "folder",
      });
    });

    workspaces.forEach((w) => {
      items.push({
        id: `ws-${w.id}`,
        label: w.name,
        section: "Workspaces",
        hint: `/${w.slug}`,
        href: `/${w.slug}`,
        icon: "workspace",
      });
    });

    items.push({
      id: "action-settings",
      label: "Settings & Platform Administration",
      section: "Actions",
      hint: "/settings",
      href: "/settings",
      icon: "settings",
    });

    items.push({
      id: "action-theme",
      label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
      section: "Actions",
      hint: "theme",
      onSelect: () => toggleTheme(),
      icon: "theme",
    });

    return items;
  }, [boards, folders, workspaces, currentWorkspaceSlug, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.section.toLowerCase().includes(q) ||
          (item.hint && item.hint.toLowerCase().includes(q))
      )
      .slice(0, 15);
  }, [allItems, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        const item = filtered[selectedIndex];
        onClose();
        if (item.onSelect) {
          item.onSelect();
        } else if (item.href) {
          router.push(item.href);
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, filtered, selectedIndex, onClose, router]);

  if (!isOpen) return null;

  const renderIcon = (type: CommandItem["icon"], active: boolean) => {
    const cls = `w-3.5 h-3.5 shrink-0 ${active ? "text-accent" : "text-zinc-400"}`;
    switch (type) {
      case "board":
        return <Layout className={cls} />;
      case "folder":
        return <Folder className={cls} />;
      case "workspace":
        return <Layers className={cls} />;
      case "settings":
        return <Settings className={cls} />;
      case "theme":
        return theme === "dark" ? <Sun className={cls} /> : <Moon className={cls} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
      >
        <div className="flex items-center gap-2.5 px-3.5 h-11 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to board, folder, workspace, or action..."
            className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded border border-zinc-200 dark:border-zinc-700 text-zinc-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto py-1">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs font-mono text-zinc-500">
              No matching boards, folders, or commands.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    onClose();
                    if (item.onSelect) {
                      item.onSelect();
                    } else if (item.href) {
                      router.push(item.href);
                    }
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? "border-l-2 border-accent bg-zinc-100 dark:bg-zinc-800/70 text-zinc-900 dark:text-zinc-50 pl-3"
                      : "border-l-2 border-transparent text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 pl-3"
                  }`}
                >
                  {renderIcon(item.icon, active)}
                  <span className="flex-1 truncate font-medium">{item.label}</span>
                  <span className="text-[11px] font-mono text-zinc-400 truncate max-w-[140px]">
                    {item.hint || item.section}
                  </span>
                  {active && <CornerDownLeft className="w-3 h-3 text-accent shrink-0" />}
                </button>
              );
            })
          )}
        </div>

        <div className="px-3.5 h-8 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-500 bg-[#F4F3EF]/60 dark:bg-[#141312]/60">
          <span>↑↓ navigate • ↵ open</span>
          <span>excalispace_</span>
        </div>
      </div>
    </div>
  );
}
