import { Geometry2DFigureSpec } from "./types";

/**
 * Geometry2D → TikZ 코드 생성.
 * normalize → validate → render 마지막 단계.
 */
export function render2D(spec: Geometry2DFigureSpec): string {
  const lines: string[] = [];

  lines.push(`\\begin{tikzpicture}[scale=1]`);

  for (const [name, [x, y]] of Object.entries(spec.points)) {
    lines.push(`  \\coordinate (${name}) at (${x}, ${y});`);
  }

  for (const [a, b] of spec.segments) {
    lines.push(`  \\draw (${a}) -- (${b});`);
  }

  for (const m of spec.measurements ?? []) {
    if (m.type === "length" && m.value !== undefined && m.label) {
      lines.push(`  % measurement: ${m.label} = ${m.value} on ${m.target}`);
    }
    if (m.type === "angle" && m.value !== undefined && m.label) {
      lines.push(`  % angle: ${m.label} = ${m.value}° at ${m.target}`);
    }
  }

  const labelKeys = spec.labels ?? Object.keys(spec.points);
  for (const label of labelKeys) {
    if (!spec.points[label]) continue;
    const [x, y] = spec.points[label];
    const anchor = y >= 0 ? "above" : "below";
    lines.push(`  \\node[${anchor}] at (${x}, ${y}) {$${label}$};`);
  }

  lines.push(`\\end{tikzpicture}`);

  return lines.join("\n");
}
