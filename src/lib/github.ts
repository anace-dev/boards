/**
 * GitHub REST API integration for ExcaliSpace Workspaces
 */

interface GitHubAuthParams {
  repo: string; // "owner/repo"
  token: string;
  branch?: string;
}

const GITHUB_API_URL = "https://api.github.com";

function getHeaders(token: string) {
  return {
    Authorization: `Bearer ${token.trim()}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "ExcaliSpace-Platform",
  };
}

export async function validateGitHubRepo({ repo, token, branch = "main" }: GitHubAuthParams) {
  const parts = repo.split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error("Repository format must be 'owner/repository' (e.g. my-org/my-repo).");
  }

  const [owner, repoName] = parts;

  // 1. Check repository access
  const res = await fetch(`${GITHUB_API_URL}/repos/${owner}/${repoName}`, {
    headers: getHeaders(token),
  });

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(`Repository "${repo}" not found or token has insufficient permissions.`);
    }
    if (res.status === 401) {
      throw new Error("GitHub authentication failed or token expired. Please reconnect your GitHub account.");
    }
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.message || `GitHub error (status ${res.status})`);
  }

  const repoData = await res.json();

  // 2. Check branch exists
  const branchRes = await fetch(`${GITHUB_API_URL}/repos/${owner}/${repoName}/branches/${branch}`, {
    headers: getHeaders(token),
  });

  if (!branchRes.ok) {
    throw new Error(`Branch "${branch}" not found in repository "${repo}".`);
  }

  return {
    valid: true,
    fullName: repoData.full_name,
    description: repoData.description || "",
    isPrivate: repoData.private,
    defaultBranch: repoData.default_branch,
    permissions: repoData.permissions,
  };
}

export async function pushFileToGitHub({
  repo,
  token,
  branch = "main",
  filePath,
  content,
  commitMessage,
  currentSha,
}: GitHubAuthParams & {
  filePath: string;
  content: string;
  commitMessage?: string;
  currentSha?: string | null;
}) {
  const [owner, repoName] = repo.split("/");
  const cleanPath = filePath.replace(/^\/+/, "");

  // If no currentSha provided, check if file exists to retrieve current blob SHA
  let fileSha = currentSha;
  if (!fileSha) {
    try {
      const checkRes = await fetch(
        `${GITHUB_API_URL}/repos/${owner}/${repoName}/contents/${cleanPath}?ref=${branch}`,
        { headers: getHeaders(token) }
      );
      if (checkRes.ok) {
        const checkData = await checkRes.json();
        fileSha = checkData.sha;
      }
    } catch {
      // file might not exist yet, which is expected
    }
  }

  const base64Content = Buffer.from(content, "utf8").toString("base64");

  const body: any = {
    message: commitMessage || `chore(canvas): update ${cleanPath} from ExcaliSpace`,
    content: base64Content,
    branch,
  };

  if (fileSha) {
    body.sha = fileSha;
  }

  const putRes = await fetch(`${GITHUB_API_URL}/repos/${owner}/${repoName}/contents/${cleanPath}`, {
    method: "PUT",
    headers: {
      ...getHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!putRes.ok) {
    const errorData = await putRes.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to commit file to GitHub (status ${putRes.status})`);
  }

  const resData = await putRes.json();

  return {
    success: true,
    commitSha: resData.commit?.sha,
    blobSha: resData.content?.sha,
    htmlUrl: resData.content?.html_url,
    commitUrl: resData.commit?.html_url,
  };
}

export async function pullBoardsFromGitHub({
  repo,
  token,
  branch = "main",
  dirPath = "diagrams",
}: GitHubAuthParams & { dirPath?: string }) {
  const [owner, repoName] = repo.split("/");
  const cleanDir = dirPath.replace(/^\/+|\/+$/g, "");

  const listRes = await fetch(
    `${GITHUB_API_URL}/repos/${owner}/${repoName}/contents/${cleanDir}?ref=${branch}`,
    { headers: getHeaders(token) }
  );

  if (!listRes.ok) {
    if (listRes.status === 404) {
      return []; // Directory doesn't exist yet
    }
    const err = await listRes.json().catch(() => ({}));
    throw new Error(err.message || `Failed to read directory "${cleanDir}" from GitHub.`);
  }

  const items = await listRes.json();
  if (!Array.isArray(items)) {
    return [];
  }

  // Filter only .excalidraw and .json files
  const boardFiles = items.filter(
    (item) => item.type === "file" && /\.(excalidraw|json)$/i.test(item.name)
  );

  const results = [];
  for (const file of boardFiles) {
    try {
      const fileRes = await fetch(file.url, { headers: getHeaders(token) });
      if (fileRes.ok) {
        const fileData = await fileRes.json();
        const content = Buffer.from(fileData.content, "base64").toString("utf8");
        results.push({
          name: file.name,
          path: file.path,
          sha: file.sha,
          htmlUrl: file.html_url,
          content,
        });
      }
    } catch (e) {
      console.error(`Failed to fetch file ${file.name}:`, e);
    }
  }

  return results;
}

export interface GitHubRepoSummary {
  id: number;
  fullName: string;
  name: string;
  owner: string;
  isPrivate: boolean;
  defaultBranch: string;
  description: string;
  htmlUrl: string;
  updatedAt: string;
  canPush: boolean;
}

export async function listUserGitHubRepos(token: string): Promise<GitHubRepoSummary[]> {
  const res = await fetch(
    `${GITHUB_API_URL}/user/repos?sort=updated&per_page=100&affiliation=owner,collaborator,organization_member`,
    {
      headers: getHeaders(token),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    if (res.status === 401) {
      const err: any = new Error("GitHub OAuth token expired or revoked");
      err.status = 401;
      throw err;
    }
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.message || `Failed to list GitHub repositories (status ${res.status})`);
  }

  const data = await res.json();
  if (!Array.isArray(data)) return [];

  return data.map((r: any) => ({
    id: r.id,
    fullName: r.full_name,
    name: r.name,
    owner: r.owner?.login || "",
    isPrivate: Boolean(r.private),
    defaultBranch: r.default_branch || "main",
    description: r.description || "",
    htmlUrl: r.html_url || "",
    updatedAt: r.updated_at || "",
    canPush: r.permissions ? Boolean(r.permissions.push || r.permissions.admin) : true,
  }));
}
