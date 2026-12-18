"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  X,
  Loader2,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Folder as FolderIcon,
} from "lucide-react";
import { parseBoardFile, ParsedBoardData } from "@/lib/board-importer";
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

interface ImportBoardModalProps {
  workspaceId: string;
  defaultFolderId?: string | null;
  folders?: Array<{ id: string; name: string }>;
  isOpen: boolean;
  onClose: () => void;
}

export function ImportBoardModal({
  workspaceId,
  defaultFolderId,
  folders = [],
  isOpen,
  onClose,
}: ImportBoardModalProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedBoardData | null>(null);
  const [title, setTitle] = useState("");
  const [folderId, setFolderId] = useState(defaultFolderId || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  if (!isOpen) return null;

  const handleProcessFile = async (file: File) => {
    setError(null);
    setSelectedFile(file);
    try {
      const text = await file.text();
      const parsed = parseBoardFile(text, file.name);
      setParsedData(parsed);
      setTitle(parsed.title);
    } catch (err: any) {
      setError(
        err?.message ||
          "Failed to parse board file. Ensure it is a valid .excalidraw or JSON file."
      );
      setParsedData(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleProcessFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleProcessFile(file);
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedData) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || parsedData.title,
          workspaceId,
          folderId: folderId || null,
          elements: parsedData.elements,
          appState: parsedData.appState,
          files: parsedData.files,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to import board");
      }

      onClose();
      router.push(`/board/${data.id}`);
    } catch (err: any) {
      setError(err?.message || "Error creating board from imported file");
      setLoading(false);
    }
  };

  return (
    <div className={MODAL_BACKDROP} onClick={onClose}>
      <div
        className={`max-w-lg p-5 ${MODAL_PANEL}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Upload className="w-4 h-4 text-accent shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Import Canvas Board
              </h3>
              <p className="text-xs text-zinc-500">
                Restore previously downloaded .excalidraw or .json files
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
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

        {!parsedData ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
              isDragging
                ? "border-accent bg-accent/10 scale-[0.995]"
                : "border-zinc-300 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-900/40 hover:border-zinc-400 dark:hover:border-zinc-600"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".excalidraw,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-10 h-10 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1B19] text-accent flex items-center justify-center mx-auto mb-3">
              <FileCode className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Click to choose a board file or drag &amp; drop here
            </p>
            <p className="text-[11px] font-mono text-zinc-500 mt-1">
              Supports .excalidraw and .json exports
            </p>
          </div>
        ) : (
          <form onSubmit={handleImport} className="space-y-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-ok shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {selectedFile?.name}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500">
                    {parsedData.elementCount} elements detected • ready
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setParsedData(null);
                  setSelectedFile(null);
                }}
                className="text-xs font-mono text-accent hover:underline cursor-pointer shrink-0"
              >
                Change
              </button>
            </div>

            <div className="space-y-1.5">
              <label className={`block ${LABEL}`}>Board Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Board name..."
                required
                className={INPUT}
              />
            </div>

            {folders.length > 0 && (
              <div className="space-y-1.5">
                <label className={`flex items-center gap-1.5 ${LABEL}`}>
                  <FolderIcon className="w-3 h-3 text-accent" />
                  <span>Target Folder (Optional)</span>
                </label>
                <select
                  value={folderId}
                  onChange={(e) => setFolderId(e.target.value)}
                  className={`w-full ${SELECT}`}
                >
                  <option value="">Root Workspace (No Folder)</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button type="button" onClick={onClose} className={BTN_GHOST}>
                Cancel
              </button>
              <button type="submit" disabled={loading} className={BTN_PRIMARY}>
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>Import and Open Canvas</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
