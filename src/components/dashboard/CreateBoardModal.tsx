"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Plus, Layout, Folder, X, Loader2, AlertCircle } from "lucide-react";
import {
  BTN_PRIMARY,
  BTN_GHOST,
  INPUT,
  SELECT,
  LABEL,
  MODAL_BACKDROP,
  MODAL_PANEL,
  ALERT_ERR,
} from "@/lib/ui";

interface CreateBoardModalProps {
  workspaceId: string;
  defaultFolderId?: string | null;
  folders?: Array<{ id: string; name: string }>;
  triggerClassName?: string;
  buttonLabel?: string;
}

export function CreateBoardModal({
  workspaceId,
  defaultFolderId,
  folders = [],
  triggerClassName,
  buttonLabel = "New Board",
}: CreateBoardModalProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("Untitled Board");
  const [folderId, setFolderId] = useState(defaultFolderId || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          workspaceId,
          folderId: folderId || null,
          elements: [],
          appState: {},
          files: {},
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create board");
      }

      setIsOpen(false);
      router.push(`/board/${data.id}`);
    } catch (err: any) {
      setError(err?.message || "Failed to create board");
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={triggerClassName || BTN_PRIMARY}
      >
        <Plus className="w-3.5 h-3.5" />
        <span>{buttonLabel}</span>
      </button>

      {isOpen &&
        mounted &&
        createPortal(
          <div className={MODAL_BACKDROP} onClick={() => setIsOpen(false)}>
            <div
              className={`max-w-md p-5 ${MODAL_PANEL}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <Layout className="w-4 h-4 text-accent shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                      Create New Board
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Spin up an Excalidraw canvas ready for your ideas
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close modal"
                  className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {error && (
                <div className={`mb-4 ${ALERT_ERR}`}>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className={`block ${LABEL}`}>Board Title</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. System Architecture Diagram"
                    className={INPUT}
                  />
                </div>

                {folders.length > 0 && (
                  <div className="space-y-1.5">
                    <label className={`flex items-center gap-1.5 ${LABEL}`}>
                      <Folder className="w-3 h-3 text-accent" />
                      <span>Folder (Optional)</span>
                    </label>
                    <select
                      value={folderId}
                      onChange={(e) => setFolderId(e.target.value)}
                      className={`w-full ${SELECT}`}
                    >
                      <option value="">Workspace Root (No Folder)</option>
                      {folders.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className={BTN_GHOST}
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={loading} className={BTN_PRIMARY}>
                    {loading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>Create Board</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
