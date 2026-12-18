"use client";

import React, { useState, useEffect } from "react";
import {
  Globe,
  Lock,
  Copy,
  Check,
  UserPlus,
  Trash2,
  Mail,
  Loader2,
  X,
  Share2,
  AlertCircle,
} from "lucide-react";
import {
  BTN_PRIMARY,
  BTN_GHOST,
  INPUT_SM,
  SELECT,
  LABEL,
  MODAL_BACKDROP,
  MODAL_PANEL,
  ALERT_ERR,
} from "@/lib/ui";

interface ShareBoardModalProps {
  boardId: string;
  boardTitle: string;
  isOpen: boolean;
  onClose: () => void;
  canManage: boolean;
}

export function ShareBoardModal({
  boardId,
  boardTitle,
  isOpen,
  onClose,
  canManage,
}: ShareBoardModalProps) {
  const [loading, setLoading] = useState(true);
  const [isPublic, setIsPublic] = useState(false);
  const [publicAccess, setPublicAccess] = useState("VIEWER");
  const [shares, setShares] = useState<any[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [roleInput, setRoleInput] = useState("VIEWER");
  const [isAdding, setIsAdding] = useState(false);
  const [isUpdatingPublic, setIsUpdatingPublic] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/board/${boardId}` : "";

  const loadShareData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/boards/${boardId}/share`);
      if (res.ok) {
        const data = await res.json();
        setIsPublic(data.isPublic || false);
        setPublicAccess(data.publicAccess || "VIEWER");
        setShares(data.shares || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadShareData();
    }
  }, [isOpen, boardId]);

  const handleTogglePublic = async (newPublic: boolean, newAccess?: string) => {
    setIsUpdatingPublic(true);
    setError(null);
    try {
      const res = await fetch(`/api/boards/${boardId}/share`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isPublic: newPublic,
          publicAccess: newAccess || publicAccess,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setIsPublic(data.isPublic);
        setPublicAccess(data.publicAccess);
      } else {
        setError("Failed to update public sharing settings");
      }
    } catch {
      setError("Error updating sharing settings");
    } finally {
      setIsUpdatingPublic(false);
    }
  };

  const handleAddCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;

    setIsAdding(true);
    setError(null);
    try {
      const res = await fetch(`/api/boards/${boardId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput.trim(),
          role: roleInput,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setEmailInput("");
        setShares((prev) => [data, ...prev.filter((s) => s.email !== data.email)]);
      } else {
        setError(data.error || "Failed to share board");
      }
    } catch {
      setError("Error inviting collaborator");
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveCollaborator = async (shareId: string) => {
    try {
      const res = await fetch(`/api/boards/${boardId}/share/${shareId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setShares((prev) => prev.filter((s) => s.id !== shareId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!isOpen) return null;

  return (
    <div className={MODAL_BACKDROP} onClick={onClose}>
      <div
        className={`max-w-lg p-5 ${MODAL_PANEL}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Share2 className="w-4 h-4 text-accent shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 truncate">
                Share &ldquo;{boardTitle}&rdquo;
              </h2>
              <p className="text-xs text-zinc-500">
                Manage public link access and invite collaborators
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
          <div className={`mt-3 ${ALERT_ERR}`}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-zinc-500">
            <Loader2 className="w-5 h-5 animate-spin text-accent" />
            <span className="text-xs font-mono">Loading sharing settings...</span>
          </div>
        ) : (
          <div className="space-y-5 pt-4">
            {/* Public Link Sharing */}
            <div className="p-3.5 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded flex items-center justify-center shrink-0 ${
                      isPublic
                        ? "bg-ok/10 text-ok border border-ok/30"
                        : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    {isPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Public Link Access
                    </h3>
                    <p className="text-[11px] text-zinc-500 truncate">
                      {isPublic
                        ? "Anyone with the link can access this canvas"
                        : "Only invited workspace members can view"}
                    </p>
                  </div>
                </div>

                {canManage && (
                  <button
                    type="button"
                    disabled={isUpdatingPublic}
                    onClick={() => handleTogglePublic(!isPublic)}
                    aria-label="Toggle public link"
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      isPublic ? "bg-accent" : "bg-zinc-300 dark:bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        isPublic ? "translate-x-4" : "translate-x-1"
                      }`}
                    />
                  </button>
                )}
              </div>

              {isPublic && (
                <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-500 font-mono text-[11px]">access:</span>
                    <select
                      value={publicAccess}
                      disabled={!canManage || isUpdatingPublic}
                      onChange={(e) => handleTogglePublic(true, e.target.value)}
                      className={SELECT}
                    >
                      <option value="VIEWER">Can View (Read-Only)</option>
                      <option value="EDITOR">Can Edit (Collaborate)</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={copyToClipboard}
                    className={BTN_PRIMARY}
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? "Copied" : "Copy Link"}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Invite Collaborator */}
            {canManage && (
              <form onSubmit={handleAddCollaborator} className="space-y-2">
                <label className={`block ${LABEL}`}>Invite Collaborator by Email</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Mail className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2.5" />
                    <input
                      type="email"
                      required
                      placeholder="colleague@company.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className={`${INPUT_SM} pl-8`}
                    />
                  </div>
                  <select
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    className={SELECT}
                  >
                    <option value="VIEWER">VIEWER</option>
                    <option value="EDITOR">EDITOR</option>
                  </select>
                  <button type="submit" disabled={isAdding} className={`h-8 ${BTN_PRIMARY}`}>
                    {isAdding ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <UserPlus className="w-3.5 h-3.5" />
                    )}
                    <span>Invite</span>
                  </button>
                </div>
              </form>
            )}

            {/* Shared Collaborators List */}
            {shares.length > 0 && (
              <div className="space-y-2">
                <h3 className={LABEL}>Direct Collaborators ({shares.length})</h3>
                <div className="max-h-44 overflow-y-auto divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                  {shares.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between py-2 px-1 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {s.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-1.5 py-0.5 rounded-sm text-[10px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 uppercase">
                          {s.role}
                        </span>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleRemoveCollaborator(s.id)}
                            aria-label="Remove collaborator"
                            className="p-1 text-zinc-400 hover:text-bad rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
          <button type="button" onClick={onClose} className={BTN_GHOST}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
