/**
 * Utility to parse and normalize imported .excalidraw and .json board files
 */

export interface ParsedBoardData {
  title: string;
  elements: any[];
  appState: Record<string, any>;
  files: Record<string, any>;
  elementCount: number;
}

export function parseBoardFile(
  rawContent: string | object,
  originalFilename?: string
): ParsedBoardData {
  let json: any = rawContent;
  if (typeof rawContent === "string") {
    try {
      json = JSON.parse(rawContent);
    } catch {
      throw new Error("Invalid board file: Not a valid JSON document.");
    }
  }

  if (!json || typeof json !== "object") {
    throw new Error("Invalid board file format: Expected an Excalidraw JSON object.");
  }

  // 1. Extract and sanitize elements
  let elements: any[] = [];
  if (Array.isArray(json.elements)) {
    elements = json.elements;
  } else if (Array.isArray(json)) {
    elements = json;
  }

  // Filter out completely invalid or null elements
  elements = elements.filter((el) => el && typeof el === "object" && typeof el.type === "string");

  // 2. Extract and sanitize appState
  let appState: Record<string, any> = {};
  if (json.appState && typeof json.appState === "object") {
    appState = { ...json.appState };
    // Strip runtime references that break storage
    delete appState.collaborators;
    delete appState.selectedElementIds;
    delete appState.selectedGroupIds;
    delete appState.editingLinearElement;
    delete appState.cursorButton;
    delete appState.draggingElement;
    delete appState.resizingElement;
    delete appState.selectionElement;
  }

  const cleanAppState = {
    viewBackgroundColor: appState.viewBackgroundColor || "#121212",
    gridSize: appState.gridSize ?? null,
    theme: appState.theme === "light" ? "light" : "dark",
    zoom: appState.zoom || { value: 1 },
    scrollX: appState.scrollX ?? 0,
    scrollY: appState.scrollY ?? 0,
  };

  // 3. Extract embedded files (images/stickers)
  const files: Record<string, any> = json.files && typeof json.files === "object" ? json.files : {};

  // 4. Derive board title
  let title = "Imported Board";
  if (typeof json.title === "string" && json.title.trim()) {
    title = json.title.trim();
  } else if (typeof json.name === "string" && json.name.trim()) {
    title = json.name.trim();
  } else if (originalFilename) {
    const cleanName = originalFilename
      .replace(/\.(excalidraw|json)$/i, "")
      .replace(/[-_]+/g, " ")
      .trim();
    if (cleanName) {
      // Capitalize first letters
      title = cleanName
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    }
  }

  return {
    title,
    elements,
    appState: cleanAppState,
    files,
    elementCount: elements.length,
  };
}
