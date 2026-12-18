"use client";

import React, { useState, useEffect } from "react";
import {
  UserCheck,
  UserPlus,
  Trash2,
  Mail,
  Lock,
  User,
  Loader2,
  X,
  Check,
  AlertCircle,
} from "lucide-react";
import {
  BTN_PRIMARY,
  BTN_GHOST,
  INPUT_SM,
  LABEL,
  MODAL_BACKDROP,
  MODAL_PANEL,
  ALERT_ERR,
  ALERT_OK,
} from "@/lib/ui";

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UserManagementModal({ isOpen, onClose }: UserManagementModalProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadUsers();
    }
  }, [isOpen]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          isPlatformAdmin,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setName("");
        setEmail("");
        setPassword("");
        setIsPlatformAdmin(false);
        setShowCreateForm(false);
        setSuccessMsg(`User ${data.email} created! Welcome email dispatched.`);
        loadUsers();
      } else {
        setError(data.error || "Failed to create user");
      }
    } catch (err: any) {
      setError(err?.message || "Error creating user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    if (!confirm(`Are you sure you want to permanently delete user "${userEmail}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete user");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={MODAL_BACKDROP} onClick={onClose}>
      <div
        className={`max-w-2xl p-5 ${MODAL_PANEL}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-4 h-4 text-accent shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                User Management <span className="font-mono text-zinc-400 ml-1">{users.length}</span>
              </h2>
              <p className="text-xs text-zinc-500">
                Create accounts, manage system roles, and trigger welcome emails
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(!showCreateForm)}
              className={BTN_PRIMARY}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{showCreateForm ? "Cancel" : "Add User"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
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

        {showCreateForm && (
          <form
            onSubmit={handleCreateUser}
            className="mt-4 p-4 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded space-y-3"
          >
            <h3 className={LABEL}>Create New User Account</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-zinc-500">Full Name</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`${INPUT_SM} pl-8`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-zinc-500">Email Address</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2.5" />
                  <input
                    type="email"
                    required
                    placeholder="user@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${INPUT_SM} pl-8`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-zinc-500">Password</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2.5" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${INPUT_SM} pl-8`}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  id="adminToggle"
                  checked={isPlatformAdmin}
                  onChange={(e) => setIsPlatformAdmin(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700 accent-accent cursor-pointer"
                />
                <label htmlFor="adminToggle" className="text-xs font-medium cursor-pointer">
                  Platform Administrator
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className={BTN_GHOST}
              >
                Cancel
              </button>
              <button type="submit" disabled={submitting} className={BTN_PRIMARY}>
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UserPlus className="w-3.5 h-3.5" />
                )}
                <span>Create &amp; Send Welcome Email</span>
              </button>
            </div>
          </form>
        )}

        <div className="pt-4 space-y-2">
          <h3 className={LABEL}>Registered Users</h3>

          {loading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-zinc-500">
              <Loader2 className="w-4 h-4 animate-spin text-accent" />
              <span className="text-xs font-mono">Loading users...</span>
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between py-2.5 px-1 text-xs gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-mono font-semibold text-xs shrink-0">
                      {(u.name || u.email)[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {u.name || u.email}
                        </p>
                        {u.isPlatformAdmin && (
                          <span className="px-1.5 py-0.2 rounded-sm text-[9px] font-mono font-semibold bg-warn/10 text-warn border border-warn/30 uppercase">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-zinc-500 truncate">{u.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-zinc-500 shrink-0">
                    <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono">
                      <span>{u._count.workspaces} ws</span>
                      <span>•</span>
                      <span>{u._count.createdBoards} boards</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteUser(u.id, u.email)}
                      className="p-1 text-zinc-400 hover:text-bad rounded transition-colors cursor-pointer"
                      title="Delete User"
                      aria-label="Delete User"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
