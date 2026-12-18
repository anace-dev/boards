const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function makeRect(id, x, y, width, height, strokeColor, backgroundColor, seed) {
  return {
    id,
    type: "rectangle",
    x,
    y,
    width,
    height,
    angle: 0,
    strokeColor,
    backgroundColor,
    fillStyle: "solid",
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: { type: 3 },
    seed,
    version: 2,
    versionNonce: seed + 1,
    isDeleted: false,
    boundElements: null,
    updated: Date.now(),
    link: null,
    locked: false,
  };
}

function makeText(id, x, y, width, height, text, strokeColor, fontSize, seed) {
  return {
    id,
    type: "text",
    x,
    y,
    width,
    height,
    angle: 0,
    strokeColor,
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 1,
    strokeStyle: "solid",
    roughness: 0,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed,
    version: 2,
    versionNonce: seed + 1,
    isDeleted: false,
    text,
    fontSize,
    fontFamily: 3, // monospace
    textAlign: "center",
    verticalAlign: "middle",
    baseline: fontSize,
    containerId: null,
    originalText: text,
    lineHeight: 1.25,
    updated: Date.now(),
    link: null,
    locked: false,
  };
}

function makeArrow(id, x, y, dx, dy, strokeColor, seed, dashed = false) {
  return {
    id,
    type: "arrow",
    x,
    y,
    width: Math.abs(dx),
    height: Math.abs(dy),
    angle: 0,
    strokeColor,
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 2,
    strokeStyle: dashed ? "dashed" : "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: { type: 2 },
    seed,
    version: 2,
    versionNonce: seed + 1,
    isDeleted: false,
    points: [
      [0, 0],
      [dx, dy],
    ],
    lastCommittedPoint: null,
    startBinding: null,
    endBinding: null,
    startArrowhead: null,
    endArrowhead: "arrow",
    updated: Date.now(),
    link: null,
    locked: false,
    customData: dashed
      ? { flowAnimated: true, flowSpeed: 1, flowDirection: "forward" }
      : undefined,
  };
}

async function main() {
  console.log("🌱 Seeding sample test dataset for boards_ by anace.dev...");

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Sample Users (Admin, Editor, Viewer)
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@anace.dev" },
    update: {
      name: "Admin User",
      passwordHash,
      isPlatformAdmin: true,
      accentColor: "#C2410C",
    },
    create: {
      email: "admin@anace.dev",
      name: "Admin User",
      passwordHash,
      isPlatformAdmin: true,
      accentColor: "#C2410C",
      preferredTheme: "light",
    },
  });

  const editorUser = await prisma.user.upsert({
    where: { email: "editor@anace.dev" },
    update: { name: "Platform Editor", passwordHash },
    create: {
      email: "editor@anace.dev",
      name: "Platform Editor",
      passwordHash,
      isPlatformAdmin: false,
      accentColor: "#2F7D4F",
      preferredTheme: "dark",
    },
  });

  const viewerUser = await prisma.user.upsert({
    where: { email: "viewer@anace.dev" },
    update: { name: "Stakeholder Viewer", passwordHash },
    create: {
      email: "viewer@anace.dev",
      name: "Stakeholder Viewer",
      passwordHash,
      isPlatformAdmin: false,
      accentColor: "#5A5750",
      preferredTheme: "light",
    },
  });

  console.log("👤 Sample users ready (password: password123):");
  console.log("   - admin@anace.dev  (Platform Admin)");
  console.log("   - editor@anace.dev (Editor)");
  console.log("   - viewer@anace.dev (Viewer)");

  // 2. Ensure global SystemSetting with boards_ by anace.dev branding
  await prisma.systemSetting.upsert({
    where: { id: "global" },
    update: {
      setupCompleted: true,
      brandName: "boards",
      brandSubtitle: "by anace.dev",
      brandTagline: "Self-hosted engineering canvas workspace",
    },
    create: {
      id: "global",
      setupCompleted: true,
      brandName: "boards",
      brandSubtitle: "by anace.dev",
      brandTagline: "Self-hosted engineering canvas workspace",
    },
  });

  // 3. Sample Workspaces
  const mainWs = await prisma.workspace.upsert({
    where: { slug: "product-engineering" },
    update: {},
    create: {
      name: "Product & Engineering",
      slug: "product-engineering",
    },
  });

  const infraWs = await prisma.workspace.upsert({
    where: { slug: "design-infra" },
    update: {},
    create: {
      name: "Design & Infrastructure",
      slug: "design-infra",
    },
  });

  // Ensure memberships
  const memberships = [
    { userId: adminUser.id, workspaceId: mainWs.id, role: "OWNER" },
    { userId: editorUser.id, workspaceId: mainWs.id, role: "EDITOR" },
    { userId: viewerUser.id, workspaceId: mainWs.id, role: "VIEWER" },
    { userId: adminUser.id, workspaceId: infraWs.id, role: "OWNER" },
    { userId: editorUser.id, workspaceId: infraWs.id, role: "ADMIN" },
  ];

  for (const m of memberships) {
    await prisma.workspaceMember.upsert({
      where: {
        userId_workspaceId: { userId: m.userId, workspaceId: m.workspaceId },
      },
      update: { role: m.role },
      create: m,
    });
  }

  // 4. Folders in Product & Engineering
  async function ensureFolder(workspaceId, name, parentId = null) {
    let f = await prisma.folder.findFirst({
      where: { workspaceId, name, parentId },
    });
    if (!f) {
      f = await prisma.folder.create({
        data: { workspaceId, name, parentId },
      });
    }
    return f;
  }

  const archFolder = await ensureFolder(mainWs.id, "Architecture Diagrams");
  const dbFolder = await ensureFolder(mainWs.id, "Database Schemas");
  const designFolder = await ensureFolder(mainWs.id, "Design System");
  await ensureFolder(mainWs.id, "UI Components", designFolder.id);

  // 5. Rich Sample Architecture Diagram Elements
  const architectureElements = [
    makeRect("node-client", 100, 180, 190, 90, "#1F1E1C", "#F8F7F4", 101),
    makeText("txt-client", 115, 208, 160, 34, "Web Client\nNext.js 14", "#1F1E1C", 16, 102),

    makeArrow("arr-1", 295, 225, 95, 0, "#C2410C", 103, true),

    makeRect("node-api", 395, 180, 210, 90, "#C2410C", "#FFF7ED", 104),
    makeText("txt-api", 410, 208, 180, 34, "API Gateway\nOAuth + RBAC", "#9A3412", 16, 105),

    makeArrow("arr-2", 610, 205, 105, -75, "#2F7D4F", 106, true),
    makeArrow("arr-3", 610, 245, 105, 75, "#1F1E1C", 107, false),

    makeRect("node-pg", 720, 80, 210, 90, "#2F7D4F", "#ECFDF5", 108),
    makeText("txt-pg", 735, 108, 180, 34, "PostgreSQL 16\nPrisma JSONB", "#14532D", 16, 109),

    makeRect("node-gh", 720, 280, 210, 90, "#5A5750", "#EFEEEA", 110),
    makeText("txt-gh", 735, 308, 180, 34, "GitHub Sync\n.excalidraw", "#1F1E1C", 16, 111),
  ];

  const sampleBoards = [
    {
      title: "System Architecture & Event Flow",
      folderId: archFolder.id,
      isPublic: false,
      elements: architectureElements,
    },
    {
      title: "Database ERD — Core Billing",
      folderId: dbFolder.id,
      isPublic: true,
      elements: architectureElements.slice(0, 6),
    },
    {
      title: "OAuth & SSO Sequence Diagram",
      folderId: archFolder.id,
      isPublic: false,
      elements: architectureElements.slice(0, 4),
    },
    {
      title: "CI/CD Release Pipeline",
      folderId: null,
      isPublic: true,
      elements: architectureElements.slice(0, 5),
    },
    {
      title: "Design Tokens & Component Map",
      folderId: designFolder.id,
      isPublic: false,
      elements: architectureElements.slice(0, 3),
    },
  ];

  for (const b of sampleBoards) {
    const existing = await prisma.board.findFirst({
      where: { workspaceId: mainWs.id, title: b.title },
    });
    if (!existing) {
      await prisma.board.create({
        data: {
          title: b.title,
          workspaceId: mainWs.id,
          folderId: b.folderId,
          creatorId: adminUser.id,
          isPublic: b.isPublic,
          elements: b.elements,
          appState: {
            viewBackgroundColor: "#F4F3EF",
            theme: "light",
          },
          files: {},
        },
      });
    }
  }

  console.log(`🎨 Seeded ${sampleBoards.length} sample boards across ${mainWs.name} & ${infraWs.name}.`);
  console.log("✨ Sample dataset ready!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
