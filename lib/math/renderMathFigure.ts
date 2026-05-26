import { MathFigureSpec } from "./types";
import { normalizeFigureSpec } from "./normalizeFigureSpec";
import { validateFigureSpec } from "./validateFigure";
import { render2D } from "./render2D";
import { render3D } from "./render3D";

export type RenderMathFigureResult = {
  tikz: string | null;
  figureErrors: string[];
  figureWarnings: string[];
};

/**
 * GPT 출력 raw → normalize → validate → render 순서를 강제.
 * 실패해도 crash 없이 figureErrors만 반환한다.
 * 문제 텍스트는 caller 쪽에서 별도 보존할 것.
 */
export function renderMathFigure(
  raw: unknown,
  problemText: string,
): RenderMathFigureResult {
  // 1. Normalize — GPT를 믿지 않음
  const { figure, warnings } = normalizeFigureSpec(raw, problemText);

  // 2. Validate
  const { ok, errors, warnings: vWarnings } = validateFigureSpec(figure);
  const allWarnings = [...warnings, ...vWarnings];

  if (!ok || !figure) {
    return { tikz: null, figureErrors: errors, figureWarnings: allWarnings };
  }

  // 3. Render
  try {
    const tikz = figure.kind === "geometry2d" ? render2D(figure) : render3D(figure);
    return { tikz, figureErrors: [], figureWarnings: allWarnings };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { tikz: null, figureErrors: [`render failed: ${msg}`], figureWarnings: allWarnings };
  }
}

export function wrapTikzDocument(tikz: string): string {
  return `\\documentclass[tikz,border=5pt]{standalone}
\\usepackage{tikz}
\\usetikzlibrary{calc,3d}
\\begin{document}
${tikz}
\\end{document}
`;
}
