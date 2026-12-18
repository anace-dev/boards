/**
 * Built-in Curated Icon & Architecture Libraries for Excalidraw
 * Contains 100% native Excalidraw elements grouped into reusable library items.
 */

import { generateExcalidrawId } from "./excalidraw-generator";

export interface GlobalLibraryItem {
  id: string;
  status: "published" | "unpublished";
  elements: any[];
  created: number;
  name?: string;
  error?: string;
}

export interface GlobalLibraryPackage {
  id: string;
  name: string;
  description: string;
  category: "Architecture" | "Flowchart" | "Development" | "Custom";
  icon: string;
  isBuiltIn?: boolean;
  enabled: boolean;
  itemsCount: number;
  libraryItems: GlobalLibraryItem[];
  createdAt: string;
  updatedAt: string;
}

function randomSeed(): number {
  return Math.floor(Math.random() * 2000000000);
}

function baseElem(overrides: Record<string, any> = {}) {
  return {
    id: generateExcalidrawId(),
    x: 0,
    y: 0,
    width: 60,
    height: 60,
    angle: 0,
    strokeColor: "#38bdf8",
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 0,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: { type: 3 },
    seed: randomSeed(),
    version: 1,
    versionNonce: randomSeed(),
    isDeleted: false,
    boundElements: null,
    updated: Date.now(),
    link: null,
    locked: false,
    ...overrides,
  };
}

// -----------------------------------------------------------------------------
// ICON BUILDERS (Native Excalidraw shapes)
// -----------------------------------------------------------------------------

function makeDatabaseIcon(): any[] {
  const groupId = generateExcalidrawId();
  // Cylindrical Database representation
  const topEllipse = baseElem({
    type: "ellipse",
    x: 0,
    y: 0,
    width: 70,
    height: 22,
    strokeColor: "#818cf8",
    backgroundColor: "#1e1b4b",
    groupIds: [groupId],
  });
  const body = baseElem({
    type: "rectangle",
    x: 0,
    y: 11,
    width: 70,
    height: 48,
    strokeColor: "#818cf8",
    backgroundColor: "#1e1b4b",
    roundness: null,
    groupIds: [groupId],
  });
  const bottomArc = baseElem({
    type: "ellipse",
    x: 0,
    y: 48,
    width: 70,
    height: 22,
    strokeColor: "#818cf8",
    backgroundColor: "#1e1b4b",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 5,
    y: 78,
    width: 60,
    height: 18,
    text: "Database",
    originalText: "Database",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#c7d2fe",
    groupIds: [groupId],
  });

  return [body, topEllipse, bottomArc, label];
}

function makeServerIcon(): any[] {
  const groupId = generateExcalidrawId();
  const rack = baseElem({
    type: "rectangle",
    x: 0,
    y: 0,
    width: 80,
    height: 60,
    strokeColor: "#38bdf8",
    backgroundColor: "#082f49",
    roundness: { type: 3 },
    groupIds: [groupId],
  });
  const slot1 = baseElem({
    type: "line",
    x: 8,
    y: 20,
    width: 64,
    height: 0,
    points: [[0, 0], [64, 0]],
    strokeColor: "#0284c7",
    strokeWidth: 1.5,
    groupIds: [groupId],
  });
  const slot2 = baseElem({
    type: "line",
    x: 8,
    y: 40,
    width: 64,
    height: 0,
    points: [[0, 0], [64, 0]],
    strokeColor: "#0284c7",
    strokeWidth: 1.5,
    groupIds: [groupId],
  });
  const led1 = baseElem({
    type: "ellipse",
    x: 62,
    y: 8,
    width: 6,
    height: 6,
    strokeColor: "#10b981",
    backgroundColor: "#10b981",
    groupIds: [groupId],
  });
  const led2 = baseElem({
    type: "ellipse",
    x: 62,
    y: 28,
    width: 6,
    height: 6,
    strokeColor: "#10b981",
    backgroundColor: "#10b981",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 15,
    y: 68,
    width: 50,
    height: 18,
    text: "Server",
    originalText: "Server",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#bae6fd",
    groupIds: [groupId],
  });

  return [rack, slot1, slot2, led1, led2, label];
}

function makeCloudIcon(): any[] {
  const groupId = generateExcalidrawId();
  const c1 = baseElem({
    type: "ellipse",
    x: 0,
    y: 18,
    width: 44,
    height: 36,
    strokeColor: "#60a5fa",
    backgroundColor: "#1e3a8a",
    groupIds: [groupId],
  });
  const c2 = baseElem({
    type: "ellipse",
    x: 24,
    y: 0,
    width: 46,
    height: 44,
    strokeColor: "#60a5fa",
    backgroundColor: "#1e3a8a",
    groupIds: [groupId],
  });
  const c3 = baseElem({
    type: "ellipse",
    x: 48,
    y: 14,
    width: 40,
    height: 38,
    strokeColor: "#60a5fa",
    backgroundColor: "#1e3a8a",
    groupIds: [groupId],
  });
  const base = baseElem({
    type: "rectangle",
    x: 14,
    y: 28,
    width: 60,
    height: 26,
    strokeColor: "transparent",
    backgroundColor: "#1e3a8a",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 22,
    y: 62,
    width: 45,
    height: 18,
    text: "Cloud",
    originalText: "Cloud",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#bfdbfe",
    groupIds: [groupId],
  });

  return [base, c1, c2, c3, label];
}

function makeContainerIcon(): any[] {
  const groupId = generateExcalidrawId();
  const box = baseElem({
    type: "rectangle",
    x: 0,
    y: 0,
    width: 72,
    height: 52,
    strokeColor: "#06b6d4",
    backgroundColor: "#164e63",
    roundness: { type: 3 },
    groupIds: [groupId],
  });
  // Inner container grids
  const line1 = baseElem({
    type: "line",
    x: 24,
    y: 8,
    width: 0,
    height: 36,
    points: [[0, 0], [0, 36]],
    strokeColor: "#22d3ee",
    strokeWidth: 1.5,
    groupIds: [groupId],
  });
  const line2 = baseElem({
    type: "line",
    x: 48,
    y: 8,
    width: 0,
    height: 36,
    points: [[0, 0], [0, 36]],
    strokeColor: "#22d3ee",
    strokeWidth: 1.5,
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 4,
    y: 60,
    width: 65,
    height: 18,
    text: "Container",
    originalText: "Container",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#a5f3fc",
    groupIds: [groupId],
  });

  return [box, line1, line2, label];
}

function makeQueueIcon(): any[] {
  const groupId = generateExcalidrawId();
  const pipe = baseElem({
    type: "rectangle",
    x: 0,
    y: 8,
    width: 80,
    height: 36,
    strokeColor: "#f59e0b",
    backgroundColor: "#451a03",
    roundness: { type: 3 },
    groupIds: [groupId],
  });
  const item1 = baseElem({
    type: "rectangle",
    x: 10,
    y: 14,
    width: 14,
    height: 24,
    strokeColor: "#fbbf24",
    backgroundColor: "#78350f",
    groupIds: [groupId],
  });
  const item2 = baseElem({
    type: "rectangle",
    x: 32,
    y: 14,
    width: 14,
    height: 24,
    strokeColor: "#fbbf24",
    backgroundColor: "#78350f",
    groupIds: [groupId],
  });
  const item3 = baseElem({
    type: "rectangle",
    x: 54,
    y: 14,
    width: 14,
    height: 24,
    strokeColor: "#fbbf24",
    backgroundColor: "#78350f",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 18,
    y: 52,
    width: 44,
    height: 18,
    text: "Queue",
    originalText: "Queue",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#fde68a",
    groupIds: [groupId],
  });

  return [pipe, item1, item2, item3, label];
}

function makeLoadBalancerIcon(): any[] {
  const groupId = generateExcalidrawId();
  const diamond = baseElem({
    type: "diamond",
    x: 0,
    y: 0,
    width: 68,
    height: 60,
    strokeColor: "#10b981",
    backgroundColor: "#064e3b",
    groupIds: [groupId],
  });
  const inArrow = baseElem({
    type: "line",
    x: 10,
    y: 30,
    width: 16,
    height: 0,
    points: [[0, 0], [16, 0]],
    strokeColor: "#34d399",
    strokeWidth: 2,
    groupIds: [groupId],
  });
  const outArrow1 = baseElem({
    type: "line",
    x: 42,
    y: 30,
    width: 16,
    height: -10,
    points: [[0, 0], [16, -10]],
    strokeColor: "#34d399",
    strokeWidth: 2,
    groupIds: [groupId],
  });
  const outArrow2 = baseElem({
    type: "line",
    x: 42,
    y: 30,
    width: 16,
    height: 10,
    points: [[0, 0], [16, 10]],
    strokeColor: "#34d399",
    strokeWidth: 2,
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 2,
    y: 68,
    width: 64,
    height: 18,
    text: "Balancer",
    originalText: "Balancer",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#a7f3d0",
    groupIds: [groupId],
  });

  return [diamond, inArrow, outArrow1, outArrow2, label];
}

function makeCacheIcon(): any[] {
  const groupId = generateExcalidrawId();
  const card = baseElem({
    type: "rectangle",
    x: 0,
    y: 0,
    width: 68,
    height: 56,
    strokeColor: "#ef4444",
    backgroundColor: "#450a0a",
    roundness: { type: 3 },
    groupIds: [groupId],
  });
  const bolt = baseElem({
    type: "line",
    x: 22,
    y: 12,
    width: 24,
    height: 32,
    points: [
      [14, 0],
      [4, 16],
      [16, 16],
      [8, 32],
      [24, 14],
      [12, 14],
      [18, 0],
    ],
    strokeColor: "#f87171",
    backgroundColor: "#ef4444",
    fillStyle: "solid",
    strokeWidth: 1.5,
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 14,
    y: 64,
    width: 40,
    height: 18,
    text: "Cache",
    originalText: "Cache",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#fca5a5",
    groupIds: [groupId],
  });

  return [card, bolt, label];
}

function makeUserIcon(): any[] {
  const groupId = generateExcalidrawId();
  const head = baseElem({
    type: "ellipse",
    x: 18,
    y: 0,
    width: 28,
    height: 28,
    strokeColor: "#c084fc",
    backgroundColor: "#3b0764",
    groupIds: [groupId],
  });
  const body = baseElem({
    type: "ellipse",
    x: 4,
    y: 32,
    width: 56,
    height: 28,
    strokeColor: "#c084fc",
    backgroundColor: "#3b0764",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 18,
    y: 68,
    width: 30,
    height: 18,
    text: "User",
    originalText: "User",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#e9d5ff",
    groupIds: [groupId],
  });

  return [head, body, label];
}

function makeBrowserIcon(): any[] {
  const groupId = generateExcalidrawId();
  const win = baseElem({
    type: "rectangle",
    x: 0,
    y: 0,
    width: 76,
    height: 54,
    strokeColor: "#2dd4bf",
    backgroundColor: "#134e4a",
    roundness: { type: 3 },
    groupIds: [groupId],
  });
  const titleBar = baseElem({
    type: "line",
    x: 0,
    y: 16,
    width: 76,
    height: 0,
    points: [[0, 0], [76, 0]],
    strokeColor: "#14b8a6",
    strokeWidth: 1,
    groupIds: [groupId],
  });
  const d1 = baseElem({
    type: "ellipse",
    x: 6,
    y: 6,
    width: 5,
    height: 5,
    strokeColor: "#ef4444",
    backgroundColor: "#ef4444",
    groupIds: [groupId],
  });
  const d2 = baseElem({
    type: "ellipse",
    x: 15,
    y: 6,
    width: 5,
    height: 5,
    strokeColor: "#eab308",
    backgroundColor: "#eab308",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 10,
    y: 62,
    width: 56,
    height: 18,
    text: "Browser",
    originalText: "Browser",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#99f6e4",
    groupIds: [groupId],
  });

  return [win, titleBar, d1, d2, label];
}

function makeMobileIcon(): any[] {
  const groupId = generateExcalidrawId();
  const phone = baseElem({
    type: "rectangle",
    x: 10,
    y: 0,
    width: 42,
    height: 64,
    strokeColor: "#a3e635",
    backgroundColor: "#1a2e05",
    roundness: { type: 3 },
    groupIds: [groupId],
  });
  const screen = baseElem({
    type: "rectangle",
    x: 14,
    y: 8,
    width: 34,
    height: 44,
    strokeColor: "#65a30d",
    backgroundColor: "#365314",
    roundness: null,
    groupIds: [groupId],
  });
  const button = baseElem({
    type: "ellipse",
    x: 28,
    y: 55,
    width: 6,
    height: 6,
    strokeColor: "#a3e635",
    backgroundColor: "#a3e635",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 12,
    y: 72,
    width: 40,
    height: 18,
    text: "Mobile",
    originalText: "Mobile",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#d9f99d",
    groupIds: [groupId],
  });

  return [phone, screen, button, label];
}

function makeAuthLockIcon(): any[] {
  const groupId = generateExcalidrawId();
  const shackle = baseElem({
    type: "ellipse",
    x: 18,
    y: 0,
    width: 28,
    height: 28,
    strokeColor: "#fbbf24",
    backgroundColor: "transparent",
    groupIds: [groupId],
  });
  const lockBody = baseElem({
    type: "rectangle",
    x: 10,
    y: 18,
    width: 44,
    height: 38,
    strokeColor: "#f59e0b",
    backgroundColor: "#451a03",
    roundness: { type: 3 },
    groupIds: [groupId],
  });
  const keyhole = baseElem({
    type: "ellipse",
    x: 28,
    y: 30,
    width: 8,
    height: 8,
    strokeColor: "#fbbf24",
    backgroundColor: "#fbbf24",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 14,
    y: 64,
    width: 36,
    height: 18,
    text: "Security",
    originalText: "Security",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#fde68a",
    groupIds: [groupId],
  });

  return [shackle, lockBody, keyhole, label];
}

function makeTerminalIcon(): any[] {
  const groupId = generateExcalidrawId();
  const term = baseElem({
    type: "rectangle",
    x: 0,
    y: 0,
    width: 76,
    height: 52,
    strokeColor: "#4ade80",
    backgroundColor: "#052e16",
    roundness: { type: 3 },
    groupIds: [groupId],
  });
  const prompt = baseElem({
    type: "text",
    x: 10,
    y: 12,
    width: 30,
    height: 18,
    text: ">_",
    originalText: ">_",
    fontSize: 16,
    fontFamily: 3,
    strokeColor: "#4ade80",
    groupIds: [groupId],
  });
  const label = baseElem({
    type: "text",
    x: 12,
    y: 60,
    width: 52,
    height: 18,
    text: "Service / CLI",
    originalText: "Service / CLI",
    fontSize: 12,
    fontFamily: 2,
    textAlign: "center",
    strokeColor: "#bbf7d0",
    groupIds: [groupId],
  });

  return [term, prompt, label];
}

// -----------------------------------------------------------------------------
// CURATED STARTER PACKAGES
// -----------------------------------------------------------------------------

export function getBuiltInLibraryPresets(): GlobalLibraryPackage[] {
  const now = new Date().toISOString();

  // 1. Cloud & Infrastructure Architecture
  const cloudItems: GlobalLibraryItem[] = [
    {
      id: "lib-cloud-db",
      status: "published",
      name: "Database (PostgreSQL / Relational)",
      created: Date.now(),
      elements: makeDatabaseIcon(),
    },
    {
      id: "lib-cloud-server",
      status: "published",
      name: "Server / Virtual Machine",
      created: Date.now(),
      elements: makeServerIcon(),
    },
    {
      id: "lib-cloud-service",
      status: "published",
      name: "Cloud Network / VPC",
      created: Date.now(),
      elements: makeCloudIcon(),
    },
    {
      id: "lib-cloud-container",
      status: "published",
      name: "Container / Docker",
      created: Date.now(),
      elements: makeContainerIcon(),
    },
    {
      id: "lib-cloud-lb",
      status: "published",
      name: "Load Balancer",
      created: Date.now(),
      elements: makeLoadBalancerIcon(),
    },
    {
      id: "lib-cloud-queue",
      status: "published",
      name: "Message Queue (Kafka / SQS)",
      created: Date.now(),
      elements: makeQueueIcon(),
    },
    {
      id: "lib-cloud-cache",
      status: "published",
      name: "In-Memory Cache (Redis)",
      created: Date.now(),
      elements: makeCacheIcon(),
    },
  ];

  // 2. Software & Flowchart Entities
  const softwareItems: GlobalLibraryItem[] = [
    {
      id: "lib-soft-user",
      status: "published",
      name: "User / Actor",
      created: Date.now(),
      elements: makeUserIcon(),
    },
    {
      id: "lib-soft-browser",
      status: "published",
      name: "Web Browser Application",
      created: Date.now(),
      elements: makeBrowserIcon(),
    },
    {
      id: "lib-soft-mobile",
      status: "published",
      name: "Mobile App Client",
      created: Date.now(),
      elements: makeMobileIcon(),
    },
    {
      id: "lib-soft-auth",
      status: "published",
      name: "Auth & Security Gate",
      created: Date.now(),
      elements: makeAuthLockIcon(),
    },
    {
      id: "lib-soft-terminal",
      status: "published",
      name: "Terminal / Microservice",
      created: Date.now(),
      elements: makeTerminalIcon(),
    },
  ];

  return [
    {
      id: "preset-cloud-infra",
      name: "Cloud & Infrastructure Architecture",
      description: "Ready-to-use vector components for AWS, GCP, Docker, Queues, Load Balancers, and Databases.",
      category: "Architecture",
      icon: "Cloud",
      isBuiltIn: true,
      enabled: true,
      itemsCount: cloudItems.length,
      libraryItems: cloudItems,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "preset-flowchart-symbols",
      name: "Software & Flowchart Symbols",
      description: "Users, Browsers, Mobile Devices, Security Locks, and CLI Microservices for systems design.",
      category: "Flowchart",
      icon: "Workflow",
      isBuiltIn: true,
      enabled: true,
      itemsCount: softwareItems.length,
      libraryItems: softwareItems,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

// -----------------------------------------------------------------------------
// EXCALIDRAWLIB FILE PARSER
// -----------------------------------------------------------------------------

export function parseExcalidrawLib(
  fileContent: any,
  fallbackName = "Imported Icon Library"
): GlobalLibraryPackage {
  let parsed: any = fileContent;
  if (typeof fileContent === "string") {
    try {
      parsed = JSON.parse(fileContent);
    } catch (e: any) {
      throw new Error("Invalid library file: Not a valid JSON format.");
    }
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid library file: Expected an object or array.");
  }

  let items: GlobalLibraryItem[] = [];

  // Version 2 format: { type: "excalidrawlib", version: 2, libraryItems: [...] }
  if (Array.isArray(parsed.libraryItems)) {
    items = parsed.libraryItems.map((item: any, idx: number) => ({
      id: item.id || `imported_item_${Date.now()}_${idx}`,
      status: item.status || "published",
      name: item.name || `Component ${idx + 1}`,
      created: item.created || Date.now(),
      elements: Array.isArray(item.elements) ? item.elements : [],
    }));
  }
  // Version 1 format: { type: "excalidrawlib", version: 1, library: [ [elements], [elements] ] }
  else if (Array.isArray(parsed.library)) {
    items = parsed.library.map((elements: any, idx: number) => ({
      id: `imported_item_v1_${Date.now()}_${idx}`,
      status: "published",
      name: `Component ${idx + 1}`,
      created: Date.now(),
      elements: Array.isArray(elements) ? elements : [elements],
    }));
  }
  // Raw array of library items or elements
  else if (Array.isArray(parsed)) {
    items = parsed.map((item: any, idx: number) => {
      if (item.elements && Array.isArray(item.elements)) {
        return {
          id: item.id || `imported_item_${Date.now()}_${idx}`,
          status: item.status || "published",
          name: item.name || `Component ${idx + 1}`,
          created: item.created || Date.now(),
          elements: item.elements,
        };
      }
      return {
        id: `imported_item_${Date.now()}_${idx}`,
        status: "published",
        name: `Component ${idx + 1}`,
        created: Date.now(),
        elements: Array.isArray(item) ? item : [item],
      };
    });
  }

  if (items.length === 0) {
    throw new Error("No valid library components found in this .excalidrawlib file.");
  }

  const now = new Date().toISOString();
  const libName = parsed.name || fallbackName;

  return {
    id: `custom-lib-${Date.now()}`,
    name: libName,
    description: parsed.description || `Imported library containing ${items.length} icons/components.`,
    category: "Custom",
    icon: "FolderArchive",
    isBuiltIn: false,
    enabled: true,
    itemsCount: items.length,
    libraryItems: items,
    createdAt: now,
    updatedAt: now,
  };
}
