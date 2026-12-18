"use client";

import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { signIn } from "next-auth/react";
import {
  Github,
  X,
  Loader2,
  Check,
  AlertCircle,
  ExternalLink,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  GitBranch,
  FolderGit2,
  Trash2,
  RefreshCw,
  Lock,
  Globe,
} from "lucide-react";
import {
  BTN_PRIMARY,
  BTN_GHOST,
  BTN_DANGER,
  INPUT_SM,
  SELECT,
  LABEL,
  MODAL_BACKDROP,
  MODAL_PANEL,
  ALERT_ERR,
  ALERT_OK,
} from "@/lib/ui";

interface GitHubRepoItem {
  id: number;
  fullName: string;
  name: string;
  owner: string;
  isPrivate: boolean;
  defaultBranch: string;
  description: string;
  htmlUrl: string;
  canPush: boolean;
}

interface WorkspaceGitHubModalProps {
  workspaceId: string;
  workspaceName: string;
  isOpen: boolean;
  onClose: () => void;
  userRole: string;
}

export function WorkspaceGitHubModal({
  workspaceId,
  isOpen,
  onClose,
  userRole,
}: WorkspaceGitHubModalProps) {
  const canAdmin = userRole === "OWNER" || userRole === "ADMIN";

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState<"push" | "pull" | null>(null);
  const [connectingOAuth, setConnectingOAuth] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const [connected, setConnected] = useState(false);
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("main");
  const [path, setPath] = useState("diagrams");
  const [autoSync, setAutoSync] = useState(false);

  // GitHub OAuth account & repository picker state
  const [oauthConfigured, setOauthConfigured] = useState(false);
  const [userGithubConnected, setUserGithubConnected] = useState(false);
  const [userGithubUsername, setUserGithubUsername] = useState<string | null>(null);
  const [repos, setRepos] = useState<GitHubRepoItem[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [repoFilter, setRepoFilter] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const fetchUserRepos = async () => {
    setLoadingRepos(true);
    try {
      const res = await fetch("/api/github/repos");
      const data = await res.json();
      if (data.tokenExpired) {
        setUserGithubConnected(false);
        setRepos([]);
        setMessage({
          text: "Your GitHub session expired. Please reconnect your GitHub account.",
          type: "error",
        });
        return;
      }
      if (Array.isArray(data.repos)) {
        setRepos(data.repos);
      }
    } catch (err) {
      console.error("Failed to fetch GitHub repos:", err);
    } finally {
      setLoadingRepos(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    setMessage(null);
    setRepoFilter("");

    fetch(`/api/workspaces/${workspaceId}/github`)
      .then((res) => res.json())
      .then((data) => {
        setConnected(!!data.connected);
        setRepo(data.repo || "");
        setBranch(data.branch || "main");
        setPath(data.path || "diagrams");
        setAutoSync(!!data.autoSync);
        setOauthConfigured(!!data.oauthConfigured);
        setUserGithubConnected(!!data.userGithubConnected);
        setUserGithubUsername(data.userGithubUsername || null);

        if (data.oauthConfigured && data.userGithubConnected) {
          fetchUserRepos();
        } else {
          setRepos([]);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch GitHub settings:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [isOpen, workspaceId]);

  const filteredRepos = useMemo(() => {
    const q = repoFilter.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [repos, repoFilter]);

  if (!isOpen || !mounted) return null;

  const handleConnectGitHubOAuth = async () => {
    setConnectingOAuth(true);
    setMessage(null);
    try {
      await signIn("github", { callbackUrl: window.location.href });
    } catch (err: any) {
      setMessage({
        text: err?.message || "Failed to initiate GitHub OAuth",
        type: "error",
      });
      setConnectingOAuth(false);
    }
  };

  const handleSelectRepo = (fullName: string) => {
    setRepo(fullName);
    const match = repos.find((r) => r.fullName === fullName);
    if (match?.defaultBranch) {
      setBranch(match.defaultBranch);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdmin) return;

    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/github`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repo: repo.trim(),
          branch: branch.trim(),
          path: path.trim(),
          autoSync,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to configure GitHub repository");
      }

      setConnected(true);
      setMessage({
        text: data.message || "Connected to GitHub successfully!",
        type: "success",
      });
    } catch (err: any) {
      setMessage({ text: err?.message || "Failed to connect", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm("Disconnect this GitHub repository from the workspace?")) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/github`, {
        method: "DELETE",
      });
      if (res.ok) {
        setConnected(false);
        setRepo("");
        setMessage({ text: "GitHub repository disconnected.", type: "success" });
      }
    } catch (err: any) {
      setMessage({ text: err?.message || "Failed to disconnect", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleSync = async (action: "push_all" | "pull_all") => {
    setSyncing(action === "push_all" ? "push" : "pull");
    setMessage(null);

    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/github/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to synchronize with GitHub");
      }

      setMessage({ text: data.message, type: "success" });
    } catch (err: any) {
      setMessage({ text: err?.message || "Sync failed", type: "error" });
    } finally {
      setSyncing(null);
    }
  };

  return createPortal(
    <div className={MODAL_BACKDROP} onClick={onClose}>
      <div
        className={`max-w-xl p-5 max-h-[90vh] overflow-y-auto ${MODAL_PANEL}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Github className="w-4 h-4 text-accent shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <span>GitHub Repository Integration</span>
                {connected && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-ok/10 text-ok border border-ok/30 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5" /> CONNECTED
                  </span>
                )}
              </h3>
              <p className="text-xs text-zinc-500">
                Sync canvas diagrams as native .excalidraw files with GitHub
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

        {message && (
          <div className={`mb-4 ${message.type === "success" ? ALERT_OK : ALERT_ERR}`}>
            {message.type === "success" ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center text-zinc-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-accent" />
            <span className="text-xs font-mono">Loading integration status...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Workspace Active Sync Banner */}
            {connected && (
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-zinc-500 font-mono">repo:</span>
                    <a
                      href={`https://github.com/${repo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono font-semibold text-accent hover:underline inline-flex items-center gap-1 truncate"
                    >
                      <span className="truncate">{repo}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500">
                    {branch} • {path}/
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSync("push_all")}
                    disabled={!!syncing}
                    className={`w-full ${BTN_GHOST}`}
                  >
                    {syncing === "push" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5 text-accent" />
                    )}
                    <span>Push All Boards</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSync("pull_all")}
                    disabled={!!syncing}
                    className={`w-full ${BTN_GHOST}`}
                  >
                    {syncing === "pull" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ArrowDownLeft className="w-3.5 h-3.5 text-ok" />
                    )}
                    <span>Pull from GitHub</span>
                  </button>
                </div>
              </div>
            )}

            {/* GitHub OAuth Account Connection Card */}
            {canAdmin && (
              <div className="p-3.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0">
                    <Github className="w-4 h-4 text-zinc-900 dark:text-zinc-100" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                      <span>GitHub Account</span>
                      {userGithubConnected && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-sm bg-ok/10 text-ok border border-ok/30">
                          {userGithubUsername ? `@${userGithubUsername}` : "LINKED"}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {userGithubConnected
                        ? "Authenticated via GitHub OAuth — no Personal Access Token needed."
                        : oauthConfigured
                        ? "Sign in with GitHub to pick a repository directly without a token."
                        : "GitHub OAuth is disabled. Enable it in Admin Settings → OAuth & SSO."}
                    </p>
                  </div>
                </div>

                {oauthConfigured && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {userGithubConnected && (
                      <button
                        type="button"
                        onClick={fetchUserRepos}
                        disabled={loadingRepos}
                        title="Refresh repositories"
                        className={BTN_GHOST}
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingRepos ? "animate-spin" : ""}`} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleConnectGitHubOAuth}
                      disabled={connectingOAuth}
                      className={userGithubConnected ? BTN_GHOST : BTN_PRIMARY}
                    >
                      {connectingOAuth ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Github className="w-3.5 h-3.5" />
                      )}
                      <span>{userGithubConnected ? "Reconnect" : "Connect GitHub"}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Repository Configuration Form */}
            <form onSubmit={handleSave} className="space-y-3.5">
              {userGithubConnected ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className={LABEL}>Select Repository</label>
                    {loadingRepos && (
                      <span className="text-[11px] font-mono text-zinc-500 inline-flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Loading repos...
                      </span>
                    )}
                  </div>

                  {repos.length > 0 ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={repoFilter}
                        onChange={(e) => setRepoFilter(e.target.value)}
                        placeholder="Filter your repositories..."
                        disabled={!canAdmin || saving}
                        className={INPUT_SM}
                      />
                      <select
                        value={repo}
                        onChange={(e) => handleSelectRepo(e.target.value)}
                        required
                        disabled={!canAdmin || saving}
                        className={`w-full ${SELECT}`}
                      >
                        <option value="">-- Choose a GitHub repository --</option>
                        {repo && !repos.some((r) => r.fullName === repo) && (
                          <option value={repo}>{repo} (current)</option>
                        )}
                        {filteredRepos.map((r) => (
                          <option key={r.id} value={r.fullName} disabled={!r.canPush}>
                            {r.fullName} {r.isPrivate ? "(private)" : "(public)"}
                            {!r.canPush ? " — read-only" : ""}
                          </option>
                        ))}
                      </select>
                      {repo && (
                        <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500">
                          {repos.find((r) => r.fullName === repo)?.isPrivate ? (
                            <Lock className="w-3 h-3 text-zinc-400" />
                          ) : (
                            <Globe className="w-3 h-3 text-zinc-400" />
                          )}
                          <span className="truncate">{repo}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={repo}
                      onChange={(e) => setRepo(e.target.value)}
                      placeholder="owner/repository"
                      required
                      disabled={!canAdmin || saving}
                      className={INPUT_SM}
                    />
                  )}
                </div>
              ) : (
                <div className="space-y-1">
                  <label className={`block ${LABEL}`}>Repository (owner/repo)</label>
                  <input
                    type="text"
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                    placeholder="owner/repository"
                    required
                    disabled={!canAdmin || saving}
                    className={INPUT_SM}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={`flex items-center gap-1 ${LABEL}`}>
                    <GitBranch className="w-3 h-3" />
                    <span>Target Branch</span>
                  </label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="main"
                    required
                    disabled={!canAdmin || saving}
                    className={INPUT_SM}
                  />
                </div>

                <div className="space-y-1">
                  <label className={`flex items-center gap-1 ${LABEL}`}>
                    <FolderGit2 className="w-3 h-3" />
                    <span>Diagrams Directory</span>
                  </label>
                  <input
                    type="text"
                    value={path}
                    onChange={(e) => setPath(e.target.value)}
                    placeholder="diagrams"
                    required
                    disabled={!canAdmin || saving}
                    className={INPUT_SM}
                  />
                </div>
              </div>

              {canAdmin && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                  {connected && (
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      disabled={saving}
                      className={BTN_DANGER}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Disconnect</span>
                    </button>
                  )}

                  <div className="flex items-center gap-2 ml-auto">
                    <button type="button" onClick={onClose} className={BTN_GHOST}>
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={saving || !oauthConfigured || (!userGithubConnected && !connected)}
                      className={BTN_PRIMARY}
                    >
                      {saving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      <span>{connected ? "Update Connection" : "Connect Repository"}</span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
