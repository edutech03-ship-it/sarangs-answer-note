import { MathFigureSpec } from "./types";

export type FigureValidationResult = {
  ok: boolean;
  errors: string[];
  warnings: string[];
};

/**
 * normalize → validate → render 순서에서 두 번째 관문.
 * 실패해도 앱 crash 금지 — 오류 목록만 반환한다.
 */
export function validateFigureSpec(figure: MathFigureSpec | null): FigureValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!figure) {
    return { ok: false, errors: ["figure is null"], warnings };
  }

  if (figure.kind === "geometry2d") {
    const pts = figure.points ?? {};
    if (Object.keys(pts).length === 0) {
      errors.push("2D figure has no points");
    }

    for (const [name, point] of Object.entries(pts)) {
      if (!point.every(Number.isFinite)) {
        errors.push(`Invalid 2D point: ${name}`);
      }
    }

    for (const [a, b] of figure.segments ?? []) {
      if (!pts[a]) warnings.push(`Segment references missing point: ${a}`);
      if (!pts[b]) warnings.push(`Segment references missing point: ${b}`);
    }

    if (figure.figureType === "triangle") {
      if (Object.keys(pts).length < 3) {
        errors.push("Triangle must have at least 3 points");
      }
    }
  }

  if (figure.kind === "solid3d") {
    const RULES: Array<[boolean, string]> = [
      [!figure.view, "3D figure view missing"],
      [figure.solidType === "prism" && !figure.base?.sides, "prism base.sides missing"],
      [figure.solidType === "prism" && !figure.base?.edge, "prism base.edge missing"],
      [figure.solidType === "prism" && !figure.height, "prism height missing"],
      [figure.solidType === "pyramid" && !figure.base?.sides, "pyramid base.sides missing"],
      [figure.solidType === "pyramid" && !figure.height, "pyramid height missing"],
      [(figure.solidType === "cylinder" || figure.solidType === "cone") && !figure.radius, `${figure.solidType} radius missing`],
      [(figure.solidType === "cylinder" || figure.solidType === "cone") && !figure.height, `${figure.solidType} height missing`],
      [figure.solidType === "sphere" && !figure.radius, "sphere radius missing"],
      [
        (figure.solidType === "cube" || figure.solidType === "cuboid") && !figure.width,
        `${figure.solidType} width missing`,
      ],
    ];

    for (const [cond, msg] of RULES) {
      if (cond) errors.push(msg);
    }

    if (figure.radius !== undefined && figure.radius <= 0) {
      errors.push("radius must be positive");
    }
    if (figure.height !== undefined && figure.height <= 0) {
      errors.push("height must be positive");
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}
