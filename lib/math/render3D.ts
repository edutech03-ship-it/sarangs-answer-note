import { Solid3DFigureSpec } from "./types";

// Isometric axes: x→(0.866,-0.5), y→(0,1), z→(-0.866,-0.5)
const ISO_HEADER = [
  "\\begin{tikzpicture}[",
  "  x={(0.866cm,-0.5cm)},",
  "  y={(0cm,1cm)},",
  "  z={(-0.866cm,-0.5cm)},",
  "  scale=0.8",
  "]",
].join("\n");

function vis(a: string, b: string): string {
  return `  \\draw (${a}) -- (${b});`;
}

function hid(a: string, b: string, style: string): string {
  return style === "none" ? "" : `  \\draw[dashed,gray] (${a}) -- (${b});`;
}

function coord(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

function nodeLabel(label: string, x: number, y: number, z: number, anchor = "above"): string {
  return `  \\node[${anchor}] at (${coord(x, y, z)}) {$${label}$};`;
}

// ---- Solid renderers ----

function renderCuboid(
  w: number,
  d: number,
  h: number,
  hidStyle: string,
  labels?: string[],
): string[] {
  const lines: string[] = [];
  const [W, D, H] = [w, d, h];

  // Define 8 corners: A-D bottom (y=0), E-H top (y=H)
  const corners = {
    A: [0, 0, 0], B: [W, 0, 0], C: [W, 0, D], Dv: [0, 0, D],
    E: [0, H, 0], F: [W, H, 0], G: [W, H, D], Hv: [0, H, D],
  };

  for (const [name, [x, y, z]] of Object.entries(corners)) {
    lines.push(`  \\coordinate (${name}) at (${coord(x, y, z)});`);
  }

  // Visible faces: top, front (z=0), right (x=W)
  lines.push(vis("E", "F"), vis("F", "G"), vis("G", "Hv"), vis("Hv", "E")); // top
  lines.push(vis("A", "B"), vis("B", "F"), vis("F", "E"), vis("E", "A"));   // front
  lines.push(vis("B", "C"), vis("C", "G"), vis("G", "F"), vis("F", "B"));   // right

  // Hidden edges
  lines.push(hid("A", "Dv", hidStyle));
  lines.push(hid("Dv", "C", hidStyle));
  lines.push(hid("Dv", "Hv", hidStyle));

  // Labels
  const lbl = labels ?? ["A", "B", "C", "D", "E", "F", "G", "H"];
  const positions: [string, number, number, number, string][] = [
    [lbl[0] ?? "A", 0, 0, 0, "below left"],
    [lbl[1] ?? "B", W, 0, 0, "below right"],
    [lbl[2] ?? "C", W, 0, D, "below right"],
    [lbl[3] ?? "D", 0, 0, D, "below left"],
    [lbl[4] ?? "E", 0, H, 0, "above left"],
    [lbl[5] ?? "F", W, H, 0, "above right"],
    [lbl[6] ?? "G", W, H, D, "above right"],
    [lbl[7] ?? "H", 0, H, D, "above left"],
  ];
  for (const [l, x, y, z, anc] of positions) {
    if (l) lines.push(nodeLabel(l, x, y, z, anc));
  }

  return lines;
}

function renderTriangularPrism(
  edge: number,
  h: number,
  hidStyle: string,
  labels?: string[],
): string[] {
  const lines: string[] = [];
  const e = edge;
  const th = (e * Math.sqrt(3)) / 2; // equilateral triangle height

  // Base triangle ABC, top triangle DEF
  const pts = {
    A: [0, 0, 0],
    B: [e, 0, 0],
    C: [e / 2, 0, th],
    D: [0, h, 0],
    E: [e, h, 0],
    F: [e / 2, h, th],
  };

  for (const [name, [x, y, z]] of Object.entries(pts)) {
    lines.push(`  \\coordinate (${name}) at (${coord(x, y, z)});`);
  }

  // Visible: top face DEF, front face ABED, right face BCFE
  lines.push(vis("D", "E"), vis("E", "F"), vis("F", "D"));   // top
  lines.push(vis("A", "B"), vis("B", "E"), vis("E", "D"), vis("D", "A")); // front
  lines.push(vis("B", "C"), vis("C", "F"), vis("F", "E"));   // right

  // Hidden: back edges AC, CF
  lines.push(hid("A", "C", hidStyle));
  lines.push(hid("C", "F", hidStyle));

  const lbl = labels ?? ["A", "B", "C", "D", "E", "F"];
  const positions: [string, number, number, number, string][] = [
    [lbl[0] ?? "A", 0, 0, 0, "below left"],
    [lbl[1] ?? "B", e, 0, 0, "below right"],
    [lbl[2] ?? "C", e / 2, 0, th, "below"],
    [lbl[3] ?? "D", 0, h, 0, "above left"],
    [lbl[4] ?? "E", e, h, 0, "above right"],
    [lbl[5] ?? "F", e / 2, h, th, "above"],
  ];
  for (const [l, x, y, z, anc] of positions) {
    if (l) lines.push(nodeLabel(l, x, y, z, anc));
  }

  return lines;
}

function renderPrism(
  sides: number,
  edge: number,
  h: number,
  hidStyle: string,
  labels?: string[],
): string[] {
  if (sides === 3) return renderTriangularPrism(edge, h, hidStyle, labels);

  // Generic regular n-gon prism
  const lines: string[] = [];
  const r = edge / (2 * Math.sin(Math.PI / sides));
  const baseVerts: [number, number][] = [];

  for (let i = 0; i < sides; i++) {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
    baseVerts.push([r * Math.cos(angle), r * Math.sin(angle)]);
  }

  for (let i = 0; i < sides; i++) {
    const [x, z] = baseVerts[i];
    const name = String.fromCharCode(65 + i);
    lines.push(`  \\coordinate (${name}) at (${coord(x + r, 0, z + r)});`);
    const topName = String.fromCharCode(65 + sides + i);
    lines.push(`  \\coordinate (${topName}) at (${coord(x + r, h, z + r)});`);
  }

  // Bottom polygon
  for (let i = 0; i < sides; i++) {
    const a = String.fromCharCode(65 + i);
    const b = String.fromCharCode(65 + ((i + 1) % sides));
    lines.push(i < Math.ceil(sides / 2) ? vis(a, b) : hid(a, b, hidStyle));
  }
  // Top polygon
  for (let i = 0; i < sides; i++) {
    const a = String.fromCharCode(65 + sides + i);
    const b = String.fromCharCode(65 + sides + ((i + 1) % sides));
    lines.push(vis(a, b));
  }
  // Vertical edges
  for (let i = 0; i < sides; i++) {
    const bot = String.fromCharCode(65 + i);
    const top = String.fromCharCode(65 + sides + i);
    lines.push(i < Math.ceil(sides / 2) ? vis(bot, top) : hid(bot, top, hidStyle));
  }

  return lines;
}

function renderPyramid(
  sides: number,
  edge: number,
  h: number,
  hidStyle: string,
  labels?: string[],
): string[] {
  const lines: string[] = [];
  const r = edge / (2 * Math.sin(Math.PI / sides));

  const baseVerts: [number, number][] = [];
  for (let i = 0; i < sides; i++) {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
    baseVerts.push([r * Math.cos(angle) + r, r * Math.sin(angle) + r]);
  }

  for (let i = 0; i < sides; i++) {
    const [x, z] = baseVerts[i];
    const name = String.fromCharCode(65 + i);
    lines.push(`  \\coordinate (${name}) at (${coord(x, 0, z)});`);
  }
  lines.push(`  \\coordinate (O) at (${coord(r, h, r)});`);

  // Base edges
  for (let i = 0; i < sides; i++) {
    const a = String.fromCharCode(65 + i);
    const b = String.fromCharCode(65 + ((i + 1) % sides));
    lines.push(i < Math.ceil(sides / 2) ? vis(a, b) : hid(a, b, hidStyle));
  }
  // Lateral edges
  for (let i = 0; i < sides; i++) {
    const a = String.fromCharCode(65 + i);
    lines.push(i < Math.ceil(sides / 2) ? vis(a, "O") : hid(a, "O", hidStyle));
  }

  const lbl = labels ?? [...Array(sides).fill(0).map((_, i) => String.fromCharCode(65 + i)), "O"];
  for (let i = 0; i < sides; i++) {
    const [x, z] = baseVerts[i];
    const anc = z < r ? "below" : "above";
    if (lbl[i]) lines.push(nodeLabel(lbl[i], x, 0, z, anc));
  }
  if (lbl[sides]) lines.push(nodeLabel(lbl[sides], r, h, r, "above"));

  return lines;
}

function renderCylinder(r: number, h: number, hidStyle: string): string[] {
  const lines: string[] = [];
  const n = 0.866; // cos(30°) for isometric ellipse approximation

  // Draw as TikZ ellipses + lines (approximation without pgfplots)
  lines.push(`  % cylinder r=${r} h=${h}`);
  lines.push(`  \\draw (0,${h},0) ellipse[x radius=${r * n}cm, y radius=${r * 0.5}cm];`);
  lines.push(`  \\draw[${hidStyle === "none" ? "draw=none" : "dashed,gray"}] (0,0,0) ellipse[x radius=${r * n}cm, y radius=${r * 0.5}cm];`);
  lines.push(`  \\draw (-${r * n}cm,0) -- (-${r * n}cm,${h}cm);`);
  lines.push(`  \\draw (${r * n}cm,0) -- (${r * n}cm,${h}cm);`);

  return lines;
}

function renderCone(r: number, h: number, hidStyle: string): string[] {
  const lines: string[] = [];
  const n = 0.866;

  lines.push(`  % cone r=${r} h=${h}`);
  lines.push(`  \\draw[${hidStyle === "none" ? "draw=none" : "dashed,gray"}] (0,0,0) ellipse[x radius=${r * n}cm, y radius=${r * 0.5}cm];`);
  lines.push(`  \\draw (-${r * n}cm,0) -- (0,${h}cm);`);
  lines.push(`  \\draw (${r * n}cm,0) -- (0,${h}cm);`);
  lines.push(`  \\node[above] at (0,${h},0) {$O$};`);

  return lines;
}

function renderSphere(r: number): string[] {
  return [
    `  % sphere r=${r}`,
    `  \\draw (0,0,0) circle[radius=${r}cm];`,
    `  \\draw[dashed,gray] (0,0,0) ellipse[x radius=${r}cm, y radius=${r * 0.3}cm];`,
  ];
}

// ---- Entry point ----

/**
 * Solid3D → TikZ isometric 코드 생성.
 * normalize → validate → render 마지막 단계.
 */
export function render3D(spec: Solid3DFigureSpec): string {
  const hidStyle = spec.view?.hiddenLineStyle ?? "dashed";
  const lines: string[] = [ISO_HEADER];

  switch (spec.solidType) {
    case "cube":
    case "cuboid": {
      const w = spec.width ?? 4;
      const d = spec.depth ?? w;
      const h = spec.height ?? w;
      lines.push(...renderCuboid(w, d, h, hidStyle, spec.labels));
      break;
    }
    case "prism": {
      const sides = spec.base?.sides ?? 3;
      const edge = spec.base?.edge ?? 4;
      const h = spec.height ?? 6;
      lines.push(...renderPrism(sides, edge, h, hidStyle, spec.labels));
      break;
    }
    case "pyramid": {
      const sides = spec.base?.sides ?? 4;
      const edge = spec.base?.edge ?? 4;
      const h = spec.height ?? 5;
      lines.push(...renderPyramid(sides, edge, h, hidStyle, spec.labels));
      break;
    }
    case "cylinder":
      lines.push(...renderCylinder(spec.radius ?? 3, spec.height ?? 5, hidStyle));
      break;
    case "cone":
      lines.push(...renderCone(spec.radius ?? 3, spec.height ?? 5, hidStyle));
      break;
    case "sphere":
      lines.push(...renderSphere(spec.radius ?? 4));
      break;
    default:
      lines.push(`  % Unsupported solid type: ${(spec as Solid3DFigureSpec).solidType}`);
  }

  lines.push("\\end{tikzpicture}");
  return lines.join("\n");
}
