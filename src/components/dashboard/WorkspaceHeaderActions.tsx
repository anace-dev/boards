"use client";

import React, { useState } from "react";
import { Users, Upload, Github } from "lucide-react";
import { CreateBoardModal } from "./CreateBoardModal";
import { ManageTeamModal } from "./ManageTeamModal";
import { ImportBoardModal } from "./ImportBoardModal";
import { WorkspaceGitHubModal } from "./WorkspaceGitHubModal";
import { BTN_GHOST } from "@/lib/ui";

interface WorkspaceHeaderActionsProps {
  workspaceId: string;
  workspaceName: string;
  userRole: string;
  folders: Array<{ id: string; name: string }>;
  githubOAuthEnabled?: boolean;
}

export function WorkspaceHeaderActions({
  workspaceId,
  workspaceName,
  userRole,
  folders,
  githubOAuthEnabled = false,
}: WorkspaceHeaderActionsProps) {
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showGitHubModal, setShowGitHubModal] = useState(false);
  const canEdit = userRole !== "VIEWER";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => setShowTeamModal(true)}
        className={BTN_GHOST}
        title="Workspace Team & Members"
      >
        <Users className="w-3.5 h-3.5 text-zinc-400" />
        <span>Team</span>
      </button>

      <button
        type="button"
        onClick={() => githubOAuthEnabled && setShowGitHubModal(true)}
        disabled={!githubOAuthEnabled}
        className={BTN_GHOST}
        title={
          githubOAuthEnabled
            ? "GitHub Repository Sync"
            : "GitHub Sync disabled — enable GitHub OAuth in Admin Settings → OAuth & SSO"
        }
      >
        <Github className="w-3.5 h-3.5 text-zinc-400" />
        <span>GitHub</span>
      </button>

      {canEdit && (
        <button
          type="button"
          onClick={() => setShowImportModal(true)}
          className={BTN_GHOST}
          title="Import .excalidraw or .json board"
        >
          <Upload className="w-3.5 h-3.5 text-accent" />
          <span>Import Board</span>
        </button>
      )}

      {canEdit && (
        <CreateBoardModal
          workspaceId={workspaceId}
          folders={folders}
          buttonLabel="New Board"
        />
      )}

      <ManageTeamModal
        workspaceId={workspaceId}
        workspaceName={workspaceName}
        isOpen={showTeamModal}
        onClose={() => setShowTeamModal(false)}
        currentUserRole={userRole}
      />

      <ImportBoardModal
        workspaceId={workspaceId}
        folders={folders}
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
      />

      <WorkspaceGitHubModal
        workspaceId={workspaceId}
        workspaceName={workspaceName}
        isOpen={showGitHubModal}
        onClose={() => setShowGitHubModal(false)}
        userRole={userRole}
      />
    </div>
  );
}
