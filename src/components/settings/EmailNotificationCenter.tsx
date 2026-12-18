"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Bell,
  Mail,
  Send,
  RefreshCw,
  Check,
  AlertCircle,
  Loader2,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  Slash,
} from "lucide-react";
import {
  CARD,
  LABEL,
  INPUT_SM,
  TEXTAREA,
  SELECT,
  BTN_PRIMARY,
  BTN_GHOST,
  BTN_DANGER,
  ALERT_OK,
  ALERT_ERR,
} from "@/lib/ui";
import { formatRelativeTime } from "@/lib/utils";

interface NotificationLog {
  id: string;
  eventType: string;
  recipient: string;
  subject: string;
  status: "SENT" | "SIMULATED" | "FAILED" | "SKIPPED";
  errorMessage: string | null;
  createdAt: string;
}

interface NotificationCenterProps {
  onOpenSmtpTab?: () => void;
}

export function EmailNotificationCenter({ onOpenSmtpTab }: NotificationCenterProps) {
  const [loading, setLoading] = useState(true);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [smtpHost, setSmtpHost] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, sent: 0, simulated: 0, failed: 0, skipped: 0 });
  const [rules, setRules] = useState({
    notifyWelcomeEmail: true,
    notifyWorkspaceInvite: true,
    notifyBoardShare: true,
    notifyPasswordReset: true,
  });
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [filterEvent, setFilterEvent] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");

  const [savingRule, setSavingRule] = useState<string | null>(null);
  const [broadcastTarget, setBroadcastTarget] = useState<"all" | "custom">("all");
  const [broadcastEmail, setBroadcastEmail] = useState("");
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterEvent !== "ALL") params.set("eventType", filterEvent);
      if (filterStatus !== "ALL") params.set("status", filterStatus);

      const res = await fetch(`/api/system/notifications?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSmtpConfigured(!!data.smtpConfigured);
        setSmtpHost(data.smtpHost || null);
        if (data.rules) setRules(data.rules);
        if (data.stats) setStats(data.stats);
        setLogs(Array.isArray(data.logs) ? data.logs : []);
      }
    } catch (err) {
      console.error("Failed to load notification center:", err);
    } finally {
      setLoading(false);
    }
  }, [filterEvent, filterStatus]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleRule = async (key: keyof typeof rules) => {
    const nextValue = !rules[key];
    setSavingRule(key);
    setRules((prev) => ({ ...prev, [key]: nextValue }));
    try {
      const res = await fetch("/api/system/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: nextValue }),
      });
      if (!res.ok) {
        setRules((prev) => ({ ...prev, [key]: !nextValue }));
      }
    } catch {
      setRules((prev) => ({ ...prev, [key]: !nextValue }));
    } finally {
      setSavingRule(null);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingBroadcast(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/system/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "broadcast",
          target: broadcastTarget,
          customEmail: broadcastEmail,
          subject: broadcastSubject,
          message: broadcastMessage,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", text: data.message });
        setBroadcastSubject("");
        setBroadcastMessage("");
        setBroadcastEmail("");
        loadData();
      } else {
        setFeedback({ type: "error", text: data.error || "Failed to send notification" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", text: err?.message || "Network error" });
    } finally {
      setSendingBroadcast(false);
    }
  };

  const handleClearLogs = async () => {
    if (!confirm("Clear all email notification delivery logs?")) return;
    try {
      const res = await fetch("/api/system/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_logs" }),
      });
      if (res.ok) {
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const renderStatusBadge = (status: NotificationLog["status"]) => {
    switch (status) {
      case "SENT":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-ok/10 text-ok border border-ok/30">
            <CheckCircle2 className="w-2.5 h-2.5" /> SENT
          </span>
        );
      case "SIMULATED":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-warn/10 text-warn border border-warn/30">
            <Clock className="w-2.5 h-2.5" /> SIMULATED
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-bad/10 text-bad border border-bad/30">
            <XCircle className="w-2.5 h-2.5" /> FAILED
          </span>
        );
      case "SKIPPED":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-semibold bg-zinc-200 dark:bg-zinc-800 text-zinc-500 border border-zinc-300 dark:border-zinc-700">
            <Slash className="w-2.5 h-2.5" /> SKIPPED
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5 text-accent" />
            <span>Email Notification Center</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Control automated email triggers, broadcast platform announcements, and inspect delivery logs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSmtpTab}
            className={`px-2.5 py-1.5 rounded border text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-colors ${
              smtpConfigured
                ? "border-ok/30 bg-ok/10 text-ok hover:bg-ok/20"
                : "border-warn/30 bg-warn/10 text-warn hover:bg-warn/20"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{smtpConfigured ? `SMTP: ${smtpHost}` : "SMTP: Simulation"}</span>
          </button>

          <button type="button" onClick={loadData} disabled={loading} className={BTN_GHOST}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={`p-3.5 ${CARD}`}>
          <div className={LABEL}>Total Events</div>
          <div className="text-2xl font-mono font-semibold text-zinc-900 dark:text-zinc-50 mt-1">
            {stats.total}
          </div>
        </div>
        <div className={`p-3.5 ${CARD}`}>
          <div className={LABEL}>Delivered (SMTP)</div>
          <div className="text-2xl font-mono font-semibold text-ok mt-1">{stats.sent}</div>
        </div>
        <div className={`p-3.5 ${CARD}`}>
          <div className={LABEL}>Simulated</div>
          <div className="text-2xl font-mono font-semibold text-warn mt-1">{stats.simulated}</div>
        </div>
        <div className={`p-3.5 ${CARD}`}>
          <div className={LABEL}>Failed</div>
          <div className="text-2xl font-mono font-semibold text-bad mt-1">{stats.failed}</div>
        </div>
      </div>

      {/* Two-Column Grid: Automated Rules + Broadcast Composer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Automated Notification Triggers */}
        <div className={`p-5 space-y-3 ${CARD}`}>
          <div className="border-b border-zinc-200 dark:border-zinc-800 pb-2.5">
            <h3 className={LABEL}>Automated Email Triggers</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Enable or pause system-generated email notifications globally
            </p>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {(
              [
                {
                  key: "notifyWelcomeEmail" as const,
                  title: "Welcome & New Account",
                  desc: "Triggered on registration or admin user creation",
                },
                {
                  key: "notifyWorkspaceInvite" as const,
                  title: "Workspace Invitations",
                  desc: "Triggered when a user is added to a workspace team",
                },
                {
                  key: "notifyBoardShare" as const,
                  title: "Direct Board Sharing",
                  desc: "Triggered when a board is shared with a collaborator",
                },
                {
                  key: "notifyPasswordReset" as const,
                  title: "Password Reset Alerts",
                  desc: "Triggered when an admin resets a user's password",
                },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-zinc-500">{item.desc}</div>
                </div>

                <button
                  type="button"
                  disabled={savingRule === item.key}
                  onClick={() => handleToggleRule(item.key)}
                  aria-label={`Toggle ${item.title}`}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    rules[item.key] ? "bg-accent" : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      rules[item.key] ? "translate-x-4" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Send Platform Notification (Broadcast) */}
        <form onSubmit={handleSendBroadcast} className={`p-5 space-y-3.5 ${CARD}`}>
          <div className="border-b border-zinc-200 dark:border-zinc-800 pb-2.5">
            <h3 className={LABEL}>Dispatch Email Notification</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Send an announcement to all platform users or a specific email
            </p>
          </div>

          {feedback && (
            <div className={feedback.type === "success" ? ALERT_OK : ALERT_ERR}>
              {feedback.type === "success" ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-zinc-500">Audience</label>
              <select
                value={broadcastTarget}
                onChange={(e) => setBroadcastTarget(e.target.value as "all" | "custom")}
                className={`w-full ${SELECT}`}
              >
                <option value="all">All Platform Users</option>
                <option value="custom">Specific Email Address</option>
              </select>
            </div>

            {broadcastTarget === "custom" && (
              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-zinc-500">Recipient Email</label>
                <input
                  type="email"
                  required
                  value={broadcastEmail}
                  onChange={(e) => setBroadcastEmail(e.target.value)}
                  placeholder="user@company.com"
                  className={INPUT_SM}
                />
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-mono text-zinc-500">Subject</label>
            <input
              type="text"
              required
              value={broadcastSubject}
              onChange={(e) => setBroadcastSubject(e.target.value)}
              placeholder="e.g. Scheduled Maintenance Notice"
              className={INPUT_SM}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-mono text-zinc-500">Message</label>
            <textarea
              rows={3}
              required
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              placeholder="Write your announcement message..."
              className={TEXTAREA}
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={sendingBroadcast} className={BTN_PRIMARY}>
              {sendingBroadcast ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Send Notification</span>
            </button>
          </div>
        </form>
      </div>

      {/* Delivery Audit Log Table */}
      <div className={`overflow-hidden ${CARD}`}>
        <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className={LABEL}>Delivery Audit Log</h3>
            <span className="font-mono text-[11px] text-zinc-400">({logs.length})</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterEvent}
              onChange={(e) => setFilterEvent(e.target.value)}
              className={SELECT}
              aria-label="Filter by event type"
            >
              <option value="ALL">All Events</option>
              <option value="WELCOME">WELCOME</option>
              <option value="WORKSPACE_INVITE">WORKSPACE_INVITE</option>
              <option value="BOARD_SHARE">BOARD_SHARE</option>
              <option value="PASSWORD_RESET">PASSWORD_RESET</option>
              <option value="BROADCAST">BROADCAST</option>
              <option value="SMTP_TEST">SMTP_TEST</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={SELECT}
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses</option>
              <option value="SENT">SENT</option>
              <option value="SIMULATED">SIMULATED</option>
              <option value="FAILED">FAILED</option>
              <option value="SKIPPED">SKIPPED</option>
            </select>

            {logs.length > 0 && (
              <button type="button" onClick={handleClearLogs} className={BTN_DANGER}>
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-zinc-500">
            <Loader2 className="w-5 h-5 animate-spin text-accent" />
            <span className="text-xs font-mono">Loading delivery history...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="py-10 text-center text-xs font-mono text-zinc-500">
            No email notifications logged yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-[#F4F3EF]/60 dark:bg-[#141312]/60 text-[10px] font-mono uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-2.5">Event</th>
                  <th className="px-4 py-2.5">Recipient</th>
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                      {log.eventType}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                      {log.recipient}
                    </td>
                    <td className="px-4 py-2.5 min-w-[200px]">
                      <div className="text-zinc-900 dark:text-zinc-100 truncate max-w-xs">
                        {log.subject}
                      </div>
                      {log.errorMessage && (
                        <div className="text-[10px] font-mono text-bad truncate max-w-xs mt-0.5">
                          {log.errorMessage}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {renderStatusBadge(log.status)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-500 text-right whitespace-nowrap">
                      {formatRelativeTime(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
