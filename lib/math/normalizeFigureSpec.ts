import { MathFigureSpec, NormalizedFigureResult } from "./types";
import { buildFallbackFigureFromText } from "./fallbackFigure";

function inferFirstNumber(text: string): number | null {
  const m = text.match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

/**
 * GPT 출력을 믿지 말 것. 누락 필드를 채우고 이상값을 보정한다.
 * normalize → validate → render 순서에서 첫 번째 관문.
 */
export function normalizeFigureSpec(
  raw: unknown,
  problemText: string,
): NormalizedFigureResult {
  const warnings: string[] = [];

  let figure = raw as MathFigureSpec | null | undefined;

  if (!figure) {
    figure = buildFallbackFigureFromText(problemText);
    warnings.push("figureSpec missing; fallback figure generated");
  }

  if (!figure) {
    return { figure: null, warnings: [...warnings, "No suitable fallback figure found"] };
  }

  if (figure.kind === "solid3d") {
    figure.view ??= { projection: "isometric", hiddenLineStyle: "dashed" };

    if (figure.solidType === "prism") {
      figure.base ??= {};
      figure.base.type ??= "regular";
      figure.base.sides ??= 3;
      if (!figure.base.edge) {
        figure.base.edge = inferFirstNumber(problemText) ?? 4;
        warnings.push("prism base.edge missing; default applied");
      }
      if (!figure.height) {
        figure.height = 6;
        warnings.push("prism height missing; default applied");
      }
    }

    if (figure.solidType === "cube") {
      figure.width ??= inferFirstNumber(problemText) ?? 4;
      figure.depth ??= figure.width;
      figure.height ??= figure.width;
    }

    if (figure.solidType === "cuboid") {
      figure.width ??= 5;
      figure.depth ??= 3;
      figure.height ??= 4;
    }

    if (figure.solidType === "pyramid") {
      figure.base ??= {};
      figure.base.type ??= "regular";
      figure.base.sides ??= 4;
      figure.base.edge ??= inferFirstNumber(problemText) ?? 4;
      figure.height ??= 5;
    }

    if (figure.solidType === "cylinder") {
      figure.radius ??= inferFirstNumber(problemText) ?? 3;
      figure.height ??= 5;
    }

    if (figure.solidType === "cone") {
      figure.radius ??= inferFirstNumber(problemText) ?? 3;
      figure.height ??= 5;
    }

    if (figure.solidType === "sphere") {
      figure.radius ??= inferFirstNumber(problemText) ?? 4;
    }
  }

  if (figure.kind === "geometry2d") {
    figure.labels ??= Object.keys(figure.points ?? {});

    // 좌표 유한성 보정
    for (const [name, pt] of Object.entries(figure.points ?? {})) {
      if (!pt.every(Number.isFinite)) {
        figure.points[name] = [0, 0];
        warnings.push(`Point ${name} had non-finite coords; reset to [0,0]`);
      }
    }
  }

  return { figure, warnings };
}
