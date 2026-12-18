"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  User,
  Settings,
  Shield,
  Users,
  Layers,
  Database,
  Mail,
  ArrowLeft,
  Check,
  AlertCircle,
  Loader2,
  Trash2,
  KeyRound,
  UserPlus,
  RefreshCw,
  Clock,
  HardDrive,
  Eye,
  EyeOff,
  Palette,
  Send,
  BookOpen,
  Sparkles,
  Grid,
  UploadCloud,
  Download,
  Cloud,
  Workflow,
  PackageCheck,
  ToggleLeft,
  ToggleRight,
  ExternalLink,
  Library,
  Bell,
  LogOut,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { EmailNotificationCenter } from "@/components/settings/EmailNotificationCenter";
import { OAuthSettingsPanel } from "@/components/settings/OAuthSettingsPanel";
import { BrandingSettingsPanel } from "@/components/settings/BrandingSettingsPanel";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useBrand } from "@/components/providers/BrandingProvider";
import { ACCENT_PALETTES, normalizeAccentHex } from "@/lib/accent-theme";

interface SettingsClientViewProps {
  initialUser: {
    id: string;
    name: string | null;
    email: string;
    isPlatformAdmin: boolean;
    lastLoginAt: Date | string | null;
    accentColor: string | null;
    preferredTheme: string | null;
    createdAt: Date | string;
  };
  returnSlug: string;
}

type TabType = "profile" | "users" | "workspaces" | "boards" | "storage" | "email" | "notifications" | "oauth" | "branding";

export function SettingsClientView({ initialUser, returnSlug }: SettingsClientViewProps) {
  const router = useRouter();
  const { update } = useSession();
  const { setAccentColor: applyGlobalAccent } = useTheme();
  const { fullName: brandFullName } = useBrand();
  const [activeTab, setActiveTab] = useState<TabType>("profile");

  // Profile Form State
  const [profileName, setProfileName] = useState(initialUser.name || "");
  const [accentColor, setAccentColor] = useState(normalizeAccentHex(initialUser.accentColor));

  // Ensure the DB-persisted accent color is immediately applied on /settings load
  useEffect(() => {
    if (initialUser.accentColor) {
      applyGlobalAccent(initialUser.accentColor, true);
    }
  }, [initialUser.accentColor, applyGlobalAccent]);
  const [preferredTheme, setPreferredTheme] = useState(initialUser.preferredTheme || "dark");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // System Users State
  const [usersList, setUsersList] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePassword, setInvitePassword] = useState("");
  const [inviteIsAdmin, setInviteIsAdmin] = useState(false);
  const [invitingUser, setInvitingUser] = useState(false);
  const [resetModalUserId, setResetModalUserId] = useState<string | null>(null);
  const [adminNewPassword, setAdminNewPassword] = useState("");
  const [resettingPassword, setResettingPassword] = useState(false);

  // System Workspaces State
  const [workspaceData, setWorkspaceData] = useState<{ kpis: any; workspaces: any[] } | null>(null);
  const [workspacesLoading, setWorkspacesLoading] = useState(false);

  // System Storage State
  const [storageData, setStorageData] = useState<any>(null);
  const [storageLoading, setStorageLoading] = useState(false);

  // System Email / SMTP State
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");
  const [smtpSecure, setSmtpSecure] = useState(false);
  const [smtpFrom, setSmtpFrom] = useState("");
  const [showSmtpPassword, setShowSmtpPassword] = useState(false);
  const [smtpSaving, setSmtpSaving] = useState(false);
  const [smtpMsg, setSmtpMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [testEmailRecipient, setTestEmailRecipient] = useState(initialUser.email);
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // System Global Boards & Libraries State
  const [defaultGridMode, setDefaultGridMode] = useState(false);
  const [defaultCanvasTheme, setDefaultCanvasTheme] = useState("dark");
  const [globalLibraries, setGlobalLibraries] = useState<any[]>([]);
  const [newLibName, setNewLibName] = useState("");
  const [boardsSettingsSaving, setBoardsSettingsSaving] = useState(false);
  const [loadingLibraries, setLoadingLibraries] = useState(false);
  const [uploadingLib, setUploadingLib] = useState(false);
  const [installingPresetId, setInstallingPresetId] = useState<string | null>(null);
  const [libraryMessage, setLibraryMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const isPlatformAdmin = initialUser.isPlatformAdmin;

  // Load section data when tabs change
  useEffect(() => {
    if (activeTab === "users" && isPlatformAdmin) {
      loadUsers();
    } else if (activeTab === "workspaces" && isPlatformAdmin) {
      loadWorkspaces();
    } else if (activeTab === "storage" && isPlatformAdmin) {
      loadStorage();
    } else if (activeTab === "email" && isPlatformAdmin) {
      loadSettings();
    } else if (activeTab === "boards" && isPlatformAdmin) {
      loadSettings();
      fetchLibraries();
    }
  }, [activeTab, isPlatformAdmin]);

  const loadUsers = async () => {
    try {
      setUsersLoading(true);
      const res = await fetch("/api/users");
      if (res.ok) setUsersList(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setUsersLoading(false);
    }
  };

  const loadWorkspaces = async () => {
    try {
      setWorkspacesLoading(true);
      const res = await fetch("/api/system/workspaces");
      if (res.ok) setWorkspaceData(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setWorkspacesLoading(false);
    }
  };

  const loadStorage = async () => {
    try {
      setStorageLoading(true);
      const res = await fetch("/api/system/storage");
      if (res.ok) setStorageData(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setStorageLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const res = await fetch("/api/system/settings");
      if (res.ok) {
        const data = await res.json();
        setSmtpHost(data.smtpHost || "");
        setSmtpPort(data.smtpPort || 587);
        setSmtpUser(data.smtpUser || "");
        setSmtpSecure(!!data.smtpSecure);
        setSmtpFrom(data.smtpFrom || "");
        setDefaultGridMode(!!data.defaultGridMode);
        setDefaultCanvasTheme(data.defaultTheme || "dark");
        setGlobalLibraries(Array.isArray(data.globalLibraries) ? data.globalLibraries : []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 1. Profile update handler
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);

    if (newPassword && newPassword !== confirmPassword) {
      setProfileMsg({ type: "error", text: "New passwords do not match" });
      setProfileSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          accentColor,
          preferredTheme,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setProfileMsg({ type: "success", text: "Profile preferences saved successfully!" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        // Apply globally and refresh session
        applyGlobalAccent(data.accentColor, true);
        await update({ name: data.name, accentColor: data.accentColor, preferredTheme: data.preferredTheme });
      } else {
        setProfileMsg({ type: "error", text: data.error || "Failed to update profile" });
      }
    } catch (err: any) {
      setProfileMsg({ type: "error", text: err?.message || "An unexpected error occurred" });
    } finally {
      setProfileSaving(false);
    }
  };

  // 2. SMTP update handler
  const handleSmtpSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSmtpSaving(true);
    setSmtpMsg(null);

    try {
      const res = await fetch("/api/system/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          smtpHost,
          smtpPort,
          smtpUser,
          smtpPassword: smtpPassword || undefined,
          smtpSecure,
          smtpFrom,
        }),
      });

      if (res.ok) {
        setSmtpMsg({ type: "success", text: "SMTP configuration saved and activated!" });
        setSmtpPassword("");
      } else {
        const data = await res.json();
        setSmtpMsg({ type: "error", text: data.error || "Failed to save SMTP settings" });
      }
    } catch (err: any) {
      setSmtpMsg({ type: "error", text: err?.message || "Error saving SMTP settings" });
    } finally {
      setSmtpSaving(false);
    }
  };

  // 3. Test Email Sender
  const handleSendTestEmail = async () => {
    if (!testEmailRecipient) return;
    setSendingTest(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/system/email/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: testEmailRecipient,
          smtpHost,
          smtpPort,
          smtpUser,
          smtpPassword,
          smtpSecure,
          smtpFrom,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setTestResult({ success: true, message: data.message || "Test email sent successfully!" });
      } else {
        setTestResult({ success: false, message: data.error || "Failed to send test email" });
      }
    } catch (err: any) {
      setTestResult({ success: false, message: err?.message || "Error executing test" });
    } finally {
      setSendingTest(false);
    }
  };

  // 4. Save Boards Global Settings
  const handleSaveBoardSettings = async () => {
    setBoardsSettingsSaving(true);
    try {
      const res = await fetch("/api/system/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultGridMode,
          defaultTheme: defaultCanvasTheme,
          globalLibraries,
        }),
      });
      if (res.ok) {
        alert("Global canvas and library presets saved!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBoardsSettingsSaving(false);
    }
  };

  // Fetch full global libraries from dedicated API
  const fetchLibraries = async () => {
    setLoadingLibraries(true);
    try {
      const res = await fetch("/api/libraries");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.libraries)) {
          setGlobalLibraries(data.libraries);
        }
      }
    } catch (err) {
      console.error("Failed to load libraries:", err);
    } finally {
      setLoadingLibraries(false);
    }
  };

  // 1-Click Install Curated Starter Kits
  const handleInstallPreset = async (presetId: string) => {
    setInstallingPresetId(presetId);
    setLibraryMessage(null);
    try {
      const res = await fetch("/api/libraries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "install_preset", presetId }),
      });
      const data = await res.json();
      if (res.ok) {
        setLibraryMessage({ text: data.message || "Library kit installed successfully!", type: "success" });
        await fetchLibraries();
      } else {
        setLibraryMessage({ text: data.error || "Failed to install library kit", type: "error" });
      }
    } catch (err: any) {
      setLibraryMessage({ text: err?.message || "Network error installing preset", type: "error" });
    } finally {
      setInstallingPresetId(null);
    }
  };

  // Upload Custom .excalidrawlib or .json file
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLib(true);
    setLibraryMessage(null);
    try {
      const text = await file.text();
      const cleanName = file.name.replace(/\.(excalidrawlib|json)$/i, "");
      const res = await fetch("/api/libraries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileContent: text,
          name: cleanName,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setLibraryMessage({ text: data.message || `Library "${cleanName}" imported successfully!`, type: "success" });
        await fetchLibraries();
      } else {
        setLibraryMessage({ text: data.error || "Failed to parse .excalidrawlib file", type: "error" });
      }
    } catch (err: any) {
      setLibraryMessage({ text: err?.message || "Error reading uploaded file", type: "error" });
    } finally {
      setUploadingLib(false);
      e.target.value = "";
    }
  };

  // Toggle active status (enabled/disabled)
  const handleToggleLibrary = async (libId: string, currentEnabled: boolean) => {
    try {
      const res = await fetch(`/api/libraries/${libId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !currentEnabled }),
      });
      if (res.ok) {
        setGlobalLibraries((prev) =>
          prev.map((l) => (l.id === libId ? { ...l, enabled: !currentEnabled } : l))
        );
      }
    } catch (err) {
      console.error("Failed to toggle library:", err);
    }
  };

  // Delete Global Library
  const handleDeleteLibrary = async (libId: string) => {
    if (!confirm("Are you sure you want to remove this global library from all boards?")) return;
    try {
      const res = await fetch(`/api/libraries/${libId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setGlobalLibraries((prev) => prev.filter((l) => l.id !== libId));
        setLibraryMessage({ text: "Library removed from global registry", type: "success" });
      }
    } catch (err) {
      console.error("Failed to delete library:", err);
    }
  };

  // Export Library as .excalidrawlib JSON file
  const handleExportLibrary = (lib: any) => {
    const libFile = {
      type: "excalidrawlib",
      version: 2,
      source: "excalispace",
      name: lib.name,
      libraryItems: lib.libraryItems || [],
    };
    const blob = new Blob([JSON.stringify(libFile, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lib.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.excalidrawlib`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 6. User Invite / Creation
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setInvitingUser(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inviteName,
          email: inviteEmail,
          password: invitePassword,
          isPlatformAdmin: inviteIsAdmin,
        }),
      });

      if (res.ok) {
        setShowInviteModal(false);
        setInviteName("");
        setInviteEmail("");
        setInvitePassword("");
        setInviteIsAdmin(false);
        loadUsers();
      } else {
        const d = await res.json();
        alert(d.error || "Failed to create user");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setInvitingUser(false);
    }
  };

  // 7. Toggle User Admin Role
  const handleToggleUserAdmin = async (userId: string, currentAdmin: boolean) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPlatformAdmin: !currentAdmin }),
      });
      if (res.ok) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, isPlatformAdmin: !currentAdmin } : u))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 8. Admin Reset User Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalUserId || !adminNewPassword) return;
    setResettingPassword(true);

    try {
      const res = await fetch(`/api/users/${resetModalUserId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: adminNewPassword }),
      });

      if (res.ok) {
        alert("Password updated successfully!");
        setResetModalUserId(null);
        setAdminNewPassword("");
      } else {
        const d = await res.json();
        alert(d.error || "Failed to reset password");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResettingPassword(false);
    }
  };

  // 9. Admin Delete User
  const handleDeleteUser = async (userId: string, email: string) => {
    if (!confirm(`Permanently delete user ${email}?`)) return;
    try {
      const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        setUsersList((prev) => prev.filter((u) => u.id !== userId));
      } else {
        const d = await res.json();
        alert(d.error || "Failed to delete user");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 10. Admin Delete Workspace
  const handleDeleteWorkspace = async (workspaceId: string, name: string) => {
    if (!confirm(`Are you sure you want to delete workspace "${name}" and all its boards?`)) return;
    try {
      const res = await fetch(`/api/system/workspaces/${workspaceId}`, { method: "DELETE" });
      if (res.ok) {
        loadWorkspaces();
      } else {
        const d = await res.json();
        alert(d.error || "Failed to delete workspace");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const colorPalettes = ACCENT_PALETTES;

  const navBtnClass = (tab: string) =>
    `w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs transition-colors text-left cursor-pointer ${
      activeTab === tab
        ? "border-l-2 border-accent bg-white dark:bg-[#1C1B19] text-zinc-900 dark:text-zinc-50 font-semibold"
        : "border-l-2 border-transparent text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-100"
    }`;

  return (
    <div className="min-h-screen bg-[#F4F3EF] dark:bg-[#141312] text-zinc-900 dark:text-zinc-100 flex flex-col">
      {/* Sticky 48px Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#141312]">
        <div className="h-12 w-full px-4 flex items-center gap-4">
          <Link href={returnSlug ? `/${returnSlug}` : "/"} className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden sm:flex items-center h-full ml-4 gap-1">
            <Link
              href={returnSlug ? `/${returnSlug}` : "/"}
              className="relative h-full px-2.5 flex items-center text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              <span>Workspace</span>
            </Link>
          </nav>

          <div className="flex-1" />

          <Link
            href={returnSlug ? `/${returnSlug}` : "/"}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 text-xs font-mono text-zinc-600 dark:text-zinc-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Workspace</span>
          </Link>

          <ThemeToggle />
        </div>
      </header>

      {/* Body Container */}
      <div className="flex-1 flex flex-col md:flex-row w-full">
        {/* Settings Navigation Sidebar */}
        <aside className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800 flex flex-col justify-between md:sticky md:top-12 md:h-[calc(100vh-3rem)]">
          <div className="p-4 space-y-5 flex-1 overflow-y-auto">
            <div>
              <p className="text-[11px] font-mono text-zinc-500">~ / settings</p>
              <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2 mt-1">
                <Settings className="w-4 h-4 text-accent" />
                <span>Platform Settings</span>
              </h1>
            </div>

            <nav className="space-y-0.5">
              <div className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500">
                Personal
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={navBtnClass("profile")}
              >
                <User className={`w-3.5 h-3.5 ${activeTab === "profile" ? "text-accent" : "text-zinc-400"}`} />
                <span>Profile &amp; Preferences</span>
              </button>

              <div className="pt-4 px-2.5 py-1 flex items-center justify-between text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500">
                <span>System &amp; Admin</span>
                {isPlatformAdmin ? (
                  <span className="text-[9px] px-1.5 py-0.2 rounded-sm bg-accent/10 text-accent border border-accent/30">
                    ADMIN
                  </span>
                ) : (
                  <span className="text-[9px] px-1.5 py-0.2 rounded-sm bg-zinc-200 dark:bg-zinc-800 text-zinc-500">
                    LOCKED
                  </span>
                )}
              </div>

              {isPlatformAdmin ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab("users")}
                    className={navBtnClass("users")}
                  >
                    <Users className={`w-3.5 h-3.5 ${activeTab === "users" ? "text-accent" : "text-zinc-400"}`} />
                    <span>Users &amp; Access</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("workspaces")}
                    className={navBtnClass("workspaces")}
                  >
                    <Layers className={`w-3.5 h-3.5 ${activeTab === "workspaces" ? "text-accent" : "text-zinc-400"}`} />
                    <span>Workspaces &amp; Teams</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("boards")}
                    className={navBtnClass("boards")}
                  >
                    <BookOpen className={`w-3.5 h-3.5 ${activeTab === "boards" ? "text-accent" : "text-zinc-400"}`} />
                    <span>Boards &amp; Libraries</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("storage")}
                    className={navBtnClass("storage")}
                  >
                    <HardDrive className={`w-3.5 h-3.5 ${activeTab === "storage" ? "text-accent" : "text-zinc-400"}`} />
                    <span>Storage &amp; Database</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("email")}
                    className={navBtnClass("email")}
                  >
                    <Mail className={`w-3.5 h-3.5 ${activeTab === "email" ? "text-accent" : "text-zinc-400"}`} />
                    <span>Email Server (SMTP)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("notifications")}
                    className={navBtnClass("notifications")}
                  >
                    <Bell className={`w-3.5 h-3.5 ${activeTab === "notifications" ? "text-accent" : "text-zinc-400"}`} />
                    <span>Email Notifications</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("oauth")}
                    className={navBtnClass("oauth")}
                  >
                    <KeyRound className={`w-3.5 h-3.5 ${activeTab === "oauth" ? "text-accent" : "text-zinc-400"}`} />
                    <span>OAuth &amp; SSO</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("branding")}
                    className={navBtnClass("branding")}
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${activeTab === "branding" ? "text-accent" : "text-zinc-400"}`} />
                    <span>Branding</span>
                  </button>
                </>
              ) : (
                <div className="p-2.5 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded text-[11px] text-zinc-500">
                  System administration options are restricted to platform administrators.
                </div>
              )}
            </nav>
          </div>

          {/* User Session Footer (matches DashboardAppShell) */}
          <div className="hidden md:flex p-2.5 border-t border-zinc-200 dark:border-zinc-800 items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center font-mono font-semibold text-xs text-zinc-700 dark:text-zinc-200 shrink-0">
                {(profileName || initialUser.email)[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {profileName || "User"}
                </p>
                <p className="text-[10px] font-mono text-zinc-500 truncate">
                  {initialUser.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                title="Settings & Platform Management"
                aria-label="Settings & Platform Management"
                className="p-1.5 text-accent bg-zinc-200/60 dark:bg-zinc-800 rounded transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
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
        </aside>

        {/* Main Settings Content Area */}
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        {/* TAB 1: Profile & Preferences */}
        {activeTab === "profile" && (
          <div className="space-y-8 animate-in fade-in">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Profile & Preferences</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Customize your display identity, theme preferences, and credentials
              </p>
            </div>

            {profileMsg && (
              <div
                className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                  profileMsg.type === "success"
                    ? "bg-emerald-950/40 border-emerald-800/60 text-emerald-300"
                    : "bg-red-950/40 border-red-800/60 text-red-300"
                }`}
              >
                {profileMsg.type === "success" ? (
                  <Check className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleProfileUpdate} className="space-y-6 max-w-xl">
              {/* Profile Details */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={initialUser.email}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#1C1B19]/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-500 dark:text-zinc-400 cursor-not-allowed"
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">Managed by administrator</p>
                </div>

                {/* Accent Color Selection */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-accent" />
                    <span>Accent Theme Color</span>
                  </label>
                  <div className="flex items-center gap-3">
                    {colorPalettes.map((c) => {
                      const isSelected = accentColor.toUpperCase() === c.value.toUpperCase();
                      return (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => {
                            setAccentColor(c.value);
                            applyGlobalAccent(c.value, false);
                          }}
                          className={`w-8 h-8 rounded-full transition-transform flex items-center justify-center cursor-pointer ${
                            isSelected
                              ? "ring-2 ring-zinc-900 dark:ring-zinc-100 ring-offset-2 ring-offset-white dark:ring-offset-[#1C1B19] scale-110"
                              : "hover:scale-105"
                          }`}
                          style={{ backgroundColor: c.value }}
                          title={c.label}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preferred Canvas Theme */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Default Canvas Appearance
                  </label>
                  <select
                    value={preferredTheme}
                    onChange={(e) => setPreferredTheme(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none"
                  >
                    <option value="dark">Dark Theme (Standard)</option>
                    <option value="light">Light Theme</option>
                  </select>
                </div>
              </div>

              {/* Password Change Box */}
              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-accent" />
                  <span>Change Password</span>
                </h3>

                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-5 py-2.5 bg-accent hover:bg-accent-strong text-accent-ink text-xs font-semibold rounded-md transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {profileSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: Users & Access (Admin Only) */}
        {activeTab === "users" && isPlatformAdmin && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Platform Users</h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Manage accounts, toggle administrative privileges, and reset passwords
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadUsers}
                  className="p-2 bg-white dark:bg-[#1C1B19] hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                  title="Refresh"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowInviteModal(true)}
                  className="px-3.5 py-2 bg-accent hover:bg-accent-strong text-accent-ink rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer "
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create User</span>
                </button>
              </div>
            </div>

            {usersLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                <span className="text-xs">Loading users...</span>
              </div>
            ) : (
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-900/40">
                <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
                  <thead className="bg-white dark:bg-[#1C1B19]/90 text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Last Login</th>
                      <th className="py-3 px-4">Stats</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                    {usersList.map((u) => (
                      <tr key={u.id} className="hover:bg-white dark:bg-[#1C1B19]/30 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-zinc-900 dark:text-zinc-50">{u.name || "Unnamed"}</div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{u.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleUserAdmin(u.id, u.isPlatformAdmin)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer border ${
                              u.isPlatformAdmin
                                ? "bg-indigo-500/10 text-accent border-indigo-500/30"
                                : "bg-white dark:bg-[#1C1B19] text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700"
                            }`}
                            title="Click to toggle Admin / User role"
                          >
                            {u.isPlatformAdmin ? "Admin" : "User"}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {u.lastLoginAt ? (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-zinc-500" />
                              {formatRelativeTime(u.lastLoginAt)}
                            </span>
                          ) : (
                            <span className="text-slate-600 italic">Never</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {u._count?.workspaces || 0} workspaces • {u._count?.createdBoards || 0} boards
                        </td>
                        <td className="py-3 px-4 text-right space-x-1">
                          <button
                            type="button"
                            onClick={() => setResetModalUserId(u.id)}
                            className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-accent hover:bg-white dark:bg-[#1C1B19] rounded-lg transition-colors cursor-pointer"
                            title="Reset Password"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.email)}
                            className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-red-400 hover:bg-white dark:bg-[#1C1B19] rounded-lg transition-colors cursor-pointer"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Workspaces & KPIs (Admin Only) */}
        {activeTab === "workspaces" && isPlatformAdmin && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Workspaces & Teams</h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Cross-team workspace overview, inactive project detection and governance
                </p>
              </div>
              <button
                type="button"
                onClick={loadWorkspaces}
                className="p-2 bg-white dark:bg-[#1C1B19] hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer self-start"
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* KPIs Cards */}
            {workspaceData?.kpis && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Total Workspaces</div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{workspaceData.kpis.totalWorkspaces}</div>
                </div>
                <div className="p-4 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <div className="text-xs text-amber-400 font-medium flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Inactive (&gt;30d)</span>
                  </div>
                  <div className="text-2xl font-bold text-amber-400 mt-1">
                    {workspaceData.kpis.inactiveWorkspacesCount}
                  </div>
                </div>
                <div className="p-4 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Total Canvas Boards</div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{workspaceData.kpis.totalBoards}</div>
                </div>
                <div className="p-4 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Team Memberships</div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{workspaceData.kpis.totalMembers}</div>
                </div>
              </div>
            )}

            {/* Workspaces List Table */}
            {workspacesLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                <span className="text-xs">Loading workspaces...</span>
              </div>
            ) : (
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-900/40">
                <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
                  <thead className="bg-white dark:bg-[#1C1B19]/90 text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                    <tr>
                      <th className="py-3 px-4">Workspace</th>
                      <th className="py-3 px-4">Owner</th>
                      <th className="py-3 px-4">Stats</th>
                      <th className="py-3 px-4">Last Activity</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                    {workspaceData?.workspaces.map((w) => (
                      <tr key={w.id} className="hover:bg-white dark:bg-[#1C1B19]/30 transition-colors">
                        <td className="py-3 px-4">
                          <Link
                            href={`/${w.slug}`}
                            className="font-semibold text-zinc-900 dark:text-zinc-50 hover:text-accent transition-colors"
                          >
                            {w.name}
                          </Link>
                          <div className="text-[11px] text-zinc-500">/{w.slug}</div>
                        </td>
                        <td className="py-3 px-4">
                          {w.owner ? (
                            <div>
                              <div className="text-zinc-900 dark:text-zinc-50 font-medium">{w.owner.name || "Owner"}</div>
                              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{w.owner.email}</div>
                            </div>
                          ) : (
                            <span className="text-zinc-500 italic">No Owner</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {w.counts.boards} boards • {w.counts.folders} folders • {w.counts.members} members
                        </td>
                        <td className="py-3 px-4 text-[11px]">
                          {w.isInactive ? (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold">
                              Inactive ({formatRelativeTime(w.updatedAt)})
                            </span>
                          ) : (
                            <span className="text-zinc-500 dark:text-zinc-400">{formatRelativeTime(w.updatedAt)}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteWorkspace(w.id, w.name)}
                            className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-red-400 hover:bg-white dark:bg-[#1C1B19] rounded-lg transition-colors cursor-pointer"
                            title="Delete Workspace"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Boards & Global Libraries (Admin Only) */}
        {activeTab === "boards" && isPlatformAdmin && (
          <div className="space-y-6 animate-in fade-in max-w-2xl">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Boards & Global Presets</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Configure global defaults and preloaded Excalidraw libraries for all boards
              </p>
            </div>

            {/* Presets */}
            <div className="p-4 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">Canvas Presets</h3>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-50">Default Grid Mode</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Display canvas grid background automatically on new boards</div>
                </div>
                <input
                  type="checkbox"
                  checked={defaultGridMode}
                  onChange={(e) => setDefaultGridMode(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] text-indigo-600 focus:ring-0 cursor-pointer h-4 w-4"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-50">Default Theme</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Standard theme applied to newly created canvases</div>
                </div>
                <select
                  value={defaultCanvasTheme}
                  onChange={(e) => setDefaultCanvasTheme(e.target.value)}
                  className="px-2.5 py-1.5 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                >
                  <option value="dark">Dark Theme</option>
                  <option value="light">Light Theme</option>
                </select>
              </div>
            </div>

            {/* Global Libraries & Kits */}
            <div className="p-5 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <Library className="w-4 h-4 text-accent" />
                    <span>Global Icon & Component Libraries ({globalLibraries.length})</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Preloaded icon kits automatically made available across all boards and workspaces
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchLibraries}
                  disabled={loadingLibraries}
                  className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#1C1B19] hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingLibraries ? "animate-spin" : ""}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {libraryMessage && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    libraryMessage.type === "success"
                      ? "bg-emerald-950/40 border-emerald-800/50 text-emerald-300"
                      : "bg-red-950/40 border-red-800/50 text-red-300"
                  }`}
                >
                  {libraryMessage.type === "success" ? (
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                  <span>{libraryMessage.text}</span>
                </div>
              )}

              {/* Curated Starter Kits (1-Click Install) */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Curated Starter Kits (1-Click Install)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Preset 1: Cloud & Infra */}
                  <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                          <Cloud className="w-4 h-4 text-accent" />
                          Cloud & Infrastructure
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800/50">
                          7 Vector Icons
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                        Databases, Servers, Cloud VPC, Containers, Load Balancers, Queues, and Caches.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInstallPreset("preset-cloud-infra")}
                      disabled={installingPresetId === "preset-cloud-infra"}
                      className="w-full py-1.5 px-3 rounded-lg bg-accent hover:bg-accent-strong text-accent-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer "
                    >
                      {installingPresetId === "preset-cloud-infra" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <PackageCheck className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {globalLibraries.some((l) => l.id === "preset-cloud-infra")
                          ? "Re-install / Sync Preset"
                          : "Install Cloud Kit"}
                      </span>
                    </button>
                  </div>

                  {/* Preset 2: Software & Flowchart */}
                  <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                          <Workflow className="w-4 h-4 text-accent" />
                          Software & Flowchart
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800/50">
                          5 Vector Icons
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                        User Actors, Web Browsers, Mobile Devices, Auth Locks, and Terminal Microservices.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInstallPreset("preset-flowchart-symbols")}
                      disabled={installingPresetId === "preset-flowchart-symbols"}
                      className="w-full py-1.5 px-3 rounded-lg bg-accent hover:bg-accent-strong text-accent-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer "
                    >
                      {installingPresetId === "preset-flowchart-symbols" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <PackageCheck className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {globalLibraries.some((l) => l.id === "preset-flowchart-symbols")
                          ? "Re-install / Sync Preset"
                          : "Install Software Kit"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Upload Custom .excalidrawlib */}
              <div className="p-4 bg-zinc-50 dark:bg-[#141312]/60 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                      <UploadCloud className="w-4 h-4 text-accent" />
                      <span>Import Custom .excalidrawlib or .json Library</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Upload any library downloaded from the official community repository or exported from Excalidraw.
                    </p>
                  </div>

                  <label className="relative inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-accent hover:bg-accent-strong text-accent-ink text-xs font-semibold cursor-pointer shadow transition-colors shrink-0">
                    {uploadingLib ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    ) : (
                      <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    <span>{uploadingLib ? "Parsing..." : "Choose File"}</span>
                    <input
                      type="file"
                      accept=".excalidrawlib,.json"
                      onChange={handleFileUpload}
                      disabled={uploadingLib}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="text-[10px] text-zinc-500 flex items-center gap-1 pt-1">
                  <span>💡 Looking for icons? Browse official libraries at</span>
                  <a
                    href="https://libraries.excalidraw.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline flex items-center gap-0.5"
                  >
                    <span>libraries.excalidraw.com</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              {/* Active Installed Libraries List */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Installed Global Libraries ({globalLibraries.length})</span>
                  <span className="text-[10px] text-zinc-500">Live sync on all boards</span>
                </div>

                {globalLibraries.length === 0 ? (
                  <div className="text-center py-6 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-[#141312]/40">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">No global libraries installed yet.</p>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Click &quot;Install Cloud Kit&quot; above or upload a custom .excalidrawlib file.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {globalLibraries.map((lib) => {
                      const isEnabled = lib.enabled !== false;
                      const count = lib.itemsCount || lib.libraryItems?.length || 0;

                      return (
                        <div
                          key={lib.id}
                          className={`flex items-center justify-between p-3.5 rounded-xl border transition-colors ${
                            isEnabled
                              ? "bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700/70"
                              : "bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 opacity-60"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                isEnabled ? "bg-indigo-950 text-accent" : "bg-white dark:bg-[#1C1B19] text-zinc-500"
                              }`}
                            >
                              <Library className="w-4 h-4" />
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-50 truncate">{lib.name}</span>
                                {lib.isBuiltIn && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/40">
                                    Built-in
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-2 mt-0.5">
                                <span>{count} components</span>
                                <span>•</span>
                                <span className={isEnabled ? "text-emerald-400" : "text-amber-400"}>
                                  {isEnabled ? "Active in all boards" : "Disabled (Hidden)"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {/* Toggle Enable/Disable */}
                            <button
                              type="button"
                              onClick={() => handleToggleLibrary(lib.id, isEnabled)}
                              title={isEnabled ? "Disable for boards" : "Enable for boards"}
                              className={`p-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                                isEnabled
                                  ? "bg-emerald-950/40 border-emerald-800/50 text-emerald-400 hover:bg-emerald-900/50"
                                  : "bg-white dark:bg-[#1C1B19] border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-white"
                              }`}
                            >
                              {isEnabled ? (
                                <ToggleRight className="w-4 h-4" />
                              ) : (
                                <ToggleLeft className="w-4 h-4" />
                              )}
                            </button>

                            {/* Download / Export */}
                            <button
                              type="button"
                              onClick={() => handleExportLibrary(lib)}
                              title="Export .excalidrawlib file"
                              className="p-1.5 rounded-lg bg-white dark:bg-[#1C1B19] hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:text-zinc-50 cursor-pointer transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => handleDeleteLibrary(lib.id)}
                              title="Delete global library"
                              className="p-1.5 rounded-lg bg-white dark:bg-[#1C1B19] hover:bg-red-950 border border-zinc-300 dark:border-zinc-700 hover:border-red-800 text-zinc-500 dark:text-zinc-400 hover:text-red-400 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveBoardSettings}
                disabled={boardsSettingsSaving}
                className="px-5 py-2.5 bg-accent hover:bg-accent-strong text-accent-ink text-xs font-semibold rounded-xl  transition-all flex items-center gap-2 cursor-pointer"
              >
                {boardsSettingsSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>Save Board Presets</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: Storage & Database (Admin Only) */}
        {activeTab === "storage" && isPlatformAdmin && (
          <div className="space-y-6 animate-in fade-in max-w-3xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Storage & Database Metrics</h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Inspect database utilization, board vector weights, and disk uploads volume
                </p>
              </div>
              <button
                type="button"
                onClick={loadStorage}
                className="p-2 bg-white dark:bg-[#1C1B19] hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer self-start"
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {storageLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                <span className="text-xs">Calculating metrics...</span>
              </div>
            ) : storageData ? (
              <div className="space-y-4">
                {/* Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Total Storage Used</div>
                    <div className="text-2xl font-bold text-accent mt-1">
                      {storageData.totalUsageMB} <span className="text-sm font-normal text-zinc-500 dark:text-zinc-400">MB</span>
                    </div>
                  </div>
                  <div className="p-4 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Database Canvas JSON</div>
                    <div className="text-2xl font-bold text-emerald-400 mt-1">
                      {storageData.database.estimatedJsonMB}{" "}
                      <span className="text-sm font-normal text-zinc-500 dark:text-zinc-400">MB</span>
                    </div>
                  </div>
                  <div className="p-4 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Uploaded Assets (Disk)</div>
                    <div className="text-2xl font-bold text-accent mt-1">
                      {storageData.disk.uploadSizeMB}{" "}
                      <span className="text-sm font-normal text-zinc-500 dark:text-zinc-400">MB</span>
                    </div>
                  </div>
                </div>

                {/* Details Breakdown */}
                <div className="p-5 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">Breakdown Details</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">Total Elements:</span>
                      <strong className="text-zinc-900 dark:text-zinc-50 text-sm">{storageData.database.totalElementsCount}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">Total Boards:</span>
                      <strong className="text-zinc-900 dark:text-zinc-50 text-sm">{storageData.database.boardCount}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">Avg Board Weight:</span>
                      <strong className="text-zinc-900 dark:text-zinc-50 text-sm">{storageData.database.avgBoardKB} KB</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">Files in Disk:</span>
                      <strong className="text-zinc-900 dark:text-zinc-50 text-sm">{storageData.disk.uploadFilesCount}</strong>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* TAB 6: Email Server (SMTP) (Admin Only) */}
        {activeTab === "email" && isPlatformAdmin && (
          <div className="space-y-6 animate-in fade-in max-w-2xl">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Email Server (SMTP)</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Configure your outgoing transactional email server with application credentials
              </p>
            </div>

            {smtpMsg && (
              <div
                className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                  smtpMsg.type === "success"
                    ? "bg-emerald-950/40 border-emerald-800/60 text-emerald-300"
                    : "bg-red-950/40 border-red-800/60 text-red-300"
                }`}
              >
                {smtpMsg.type === "success" ? (
                  <Check className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{smtpMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSmtpSave} className="space-y-4 p-5 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">SMTP Credentials</h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">SMTP Host</label>
                  <input
                    type="text"
                    required
                    placeholder="smtp.gmail.com"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Port</label>
                  <input
                    type="number"
                    required
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">SMTP Username / Email</label>
                  <input
                    type="text"
                    placeholder="user@domain.com"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    App Password
                  </label>
                  <div className="relative">
                    <input
                      type={showSmtpPassword ? "text" : "password"}
                      placeholder="••••••••••••••••"
                      value={smtpPassword}
                      onChange={(e) => setSmtpPassword(e.target.value)}
                      className="w-full pl-3 pr-8 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSmtpPassword(!showSmtpPassword)}
                      className="absolute right-2.5 top-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-50"
                    >
                      {showSmtpPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Sender &ldquo;From&rdquo; Display</label>
                <input
                  type="text"
                  placeholder='ExcaliSpace &lt;noreply@excalispace.local&gt;'
                  value={smtpFrom}
                  onChange={(e) => setSmtpFrom(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="smtpSecureToggle"
                  checked={smtpSecure}
                  onChange={(e) => setSmtpSecure(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] text-indigo-600 focus:ring-0 cursor-pointer"
                />
                <label htmlFor="smtpSecureToggle" className="text-xs text-zinc-700 dark:text-zinc-300 font-medium cursor-pointer">
                  Use SSL/TLS (Direct port 465 or required encryption)
                </label>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={smtpSaving}
                  className="px-5 py-2 bg-accent hover:bg-accent-strong text-accent-ink rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-2 "
                >
                  {smtpSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save SMTP Configuration</span>
                </button>
              </div>
            </form>

            {/* Test Email Section */}
            <div className="p-5 bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-3">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider flex items-center gap-2">
                <Send className="w-3.5 h-3.5 text-accent" />
                <span>Test Outgoing Connection</span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Send a real test message to verify your SMTP server responds with authentication success.
              </p>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="email"
                  placeholder="recipient@example.com"
                  value={testEmailRecipient}
                  onChange={(e) => setTestEmailRecipient(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={sendingTest}
                  onClick={handleSendTestEmail}
                  className="px-4 py-2 bg-white dark:bg-[#1C1B19] hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 rounded-xl text-xs font-medium cursor-pointer flex items-center gap-1.5"
                >
                  {sendingTest ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Send Test Email</span>
                </button>
              </div>

              {testResult && (
                <div
                  className={`mt-2 p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    testResult.success
                      ? "bg-emerald-950/40 border-emerald-800/60 text-emerald-300"
                      : "bg-red-950/40 border-red-800/60 text-red-300"
                  }`}
                >
                  {testResult.success ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{testResult.message}</span>
                </div>
              )}
            </div>
          </div>
        )}
        {/* TAB 7: Email Notification Center (Admin Only) */}
        {activeTab === "notifications" && isPlatformAdmin && (
          <EmailNotificationCenter onOpenSmtpTab={() => setActiveTab("email")} />
        )}

        {/* TAB 8: OAuth & SSO (Admin Only) */}
        {activeTab === "oauth" && isPlatformAdmin && (
          <OAuthSettingsPanel />
        )}

        {/* TAB 9: Platform Branding (Admin Only) */}
        {activeTab === "branding" && isPlatformAdmin && (
          <BrandingSettingsPanel />
        )}
      </main>
      </div>

      {/* Minimal 40px Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="w-full px-4 h-10 flex items-center gap-4 text-xs text-zinc-500">
          <span className="font-mono">{brandFullName}</span>
          <span className="font-mono text-[11px] text-zinc-400">~ / settings</span>
          <span className="flex-1" />
          <Link
            href={returnSlug ? `/${returnSlug}` : "/"}
            className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            Workspace
          </Link>
        </div>
      </footer>

      {/* Invite / Create User Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 ">
          <div className="w-full max-w-sm bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mb-3">Create New Platform User</h3>
            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="user@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Initial Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={invitePassword}
                  onChange={(e) => setInvitePassword(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="adminCheck"
                  checked={inviteIsAdmin}
                  onChange={(e) => setInviteIsAdmin(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] text-indigo-600 focus:ring-0"
                />
                <label htmlFor="adminCheck" className="text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  Platform Administrator
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-3 py-1.5 bg-white dark:bg-[#1C1B19] text-zinc-700 dark:text-zinc-300 rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={invitingUser}
                  className="px-4 py-1.5 bg-accent text-accent-ink rounded-lg text-xs font-semibold"
                >
                  {invitingUser ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModalUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 ">
          <div className="w-full max-w-sm bg-white dark:bg-[#1C1B19] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mb-2">Reset User Password</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">Assign a new password for this user account.</p>
            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={adminNewPassword}
                  onChange={(e) => setAdminNewPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1C1B19] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setResetModalUserId(null)}
                  className="px-3 py-1.5 bg-white dark:bg-[#1C1B19] text-zinc-700 dark:text-zinc-300 rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resettingPassword}
                  className="px-4 py-1.5 bg-accent text-accent-ink rounded-lg text-xs font-semibold"
                >
                  {resettingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
