"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  UserPlus,
  Trash2,
  Mail,
  Loader2,
  X,
  Check,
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
  ALERT_OK,
} from "@/lib/ui";

interface ManageTeamModalProps {
  workspaceId: string;
  workspaceName: string;
  isOpen: boolean;
  onClose: () => void;
  currentUserRole: string;
}

export function ManageTeamModal({
  workspaceId,
  workspaceName,
  isOpen,
  onClose,
  currentUserRole,
}: ManageTeamModalProps) {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [emailInput, setEmailInput] = useState("");
  const [roleInput, setRoleInput] = useState("EDITOR");
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canManage = currentUserRole === "OWNER" || currentUserRole === "ADMIN";

  const loadMembers = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/workspaces/${workspaceId}/members`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadMembers();
    }
  }, [isOpen, workspaceId]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;

    setInviting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/members`, {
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
        setSuccessMsg(`Invitation sent to ${data.user?.email || "user"}!`);
        loadMembers();
      } else {
        setError(data.error || "Failed to add team member");
      }
    } catch (err: any) {
      setError(err?.message || "Error adding team member");
    } finally {
      setInviting(false);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/members/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });

      if (res.ok) {
        setMembers((prev) =>
          prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
        );
      } else {
        const data = await res.json();
        setError(data.error || "Failed to update role");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveMember = async (memberId: string, memberEmail: string) => {
    if (!confirm(`Are you sure you want to remove ${memberEmail} from this workspace?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/members/${memberId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setMembers((prev) => prev.filter((m) => m.id !== memberId));
      } else {
        const data = await res.json();
        setError(data.error || "Failed to remove member");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={MODAL_BACKDROP} onClick={onClose}>
      <div
        className={`max-w-lg p-5 ${MODAL_PANEL}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-accent shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Team &amp; Members <span className="font-mono text-zinc-400 ml-1">{members.length}</span>
              </h2>
              <p className="text-xs text-zinc-500">
                Manage access and roles for {workspaceName}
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

        {successMsg && (
          <div className={`mt-3 ${ALERT_OK}`}>
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {canManage && (
          <form onSubmit={handleInvite} className="pt-4 space-y-2">
            <label className={`block ${LABEL}`}>Add Team Member</label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2.5" />
                <input
                  type="email"
                  required
                  placeholder="member@company.com"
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
                <option value="ADMIN">ADMIN</option>
                <option value="EDITOR">EDITOR</option>
                <option value="VIEWER">VIEWER</option>
              </select>
              <button type="submit" disabled={inviting} className={`h-8 ${BTN_PRIMARY}`}>
                {inviting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UserPlus className="w-3.5 h-3.5" />
                )}
                <span>Add</span>
              </button>
            </div>
          </form>
        )}

        <div className="pt-4 space-y-2">
          <h3 className={LABEL}>Workspace Members</h3>

          {loading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-zinc-500">
              <Loader2 className="w-4 h-4 animate-spin text-accent" />
              <span className="text-xs font-mono">Loading members...</span>
            </div>
          ) : (
            <div className="max-h-60 overflow-y-auto divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between py-2.5 px-1 text-xs gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-mono font-semibold text-xs shrink-0">
                      {(member.user?.name || member.user?.email || "U")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {member.user?.name || member.user?.email}
                      </p>
                      <p className="text-[11px] font-mono text-zinc-500 truncate">
                        {member.user?.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {canManage && member.role !== "OWNER" ? (
                      <select
                        value={member.role}
                        onChange={(e) => handleRoleChange(member.id, e.target.value)}
                        className={SELECT}
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="EDITOR">EDITOR</option>
                        <option value="VIEWER">VIEWER</option>
                      </select>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-accent/10 text-accent border border-accent/30 uppercase">
                        {member.role}
                      </span>
                    )}

                    {canManage && member.role !== "OWNER" && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member.id, member.user?.email)}
                        className="p-1 text-zinc-400 hover:text-bad rounded transition-colors cursor-pointer"
                        title="Remove Member"
                        aria-label="Remove Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button type="button" onClick={onClose} className={BTN_GHOST}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
