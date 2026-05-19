'use client';

import { useState } from 'react';
import { ConceptSummary, AnalysisResult } from '@/types';

interface ConceptSummaryCardProps {
  analysis: AnalysisResult;
  conceptSummary: ConceptSummary;
}

/**
 * 개념 요약 및 빈칸 뚫기 문제 카드 컴포넌트
 */
export default function ConceptSummaryCard({ analysis, conceptSummary }: ConceptSummaryCardProps) {
  const [revealedBlanks, setRevealedBlanks] = useState<Set<number>>(new Set());

  /** 빈칸 정답 토글 */
  const toggleBlank = (id: number) => {
    setRevealedBlanks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* 개념 분석 */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-6 border-2 border-purple-100">
        <h3 className="text-lg font-bold text-purple-700 mb-3">
          🔍 문제 분석 결과 — {analysis.topic}
        </h3>
        <p className="text-gray-700 leading-relaxed mb-4">{analysis.summary}</p>
        <div className="flex flex-wrap gap-2">
          {analysis.concepts.map((c, i) => (
            <span key={i} className="bg-purple-200 text-purple-700 rounded-full px-3 py-1 text-sm font-medium">
              #{c}
            </span>
          ))}
        </div>
      </div>

      {/* 단원 핵심 개념 */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-6 border-2 border-amber-100">
        <h3 className="text-lg font-bold text-amber-700 mb-3">
          📚 {conceptSummary.unit} — 핵심 개념
        </h3>
        <ul className="space-y-2">
          {conceptSummary.keyConcepts.map((concept, i) => (
            <li key={i} className="flex items-start gap-2 text-gray-700">
              <span className="text-amber-500 font-bold">{i + 1}.</span>
              {concept}
            </li>
          ))}
        </ul>
      </div>

      {/* 빈칸 뚫기 문제 */}
      <div className="bg-white rounded-3xl p-6 border-2 border-sky-100">
        <h3 className="text-lg font-bold text-sky-700 mb-4">
          ✏️ 빈칸 채우기 문제 (10문제)
        </h3>
        <div className="space-y-3">
          {conceptSummary.fillBlankProblems.map((p) => (
            <div key={p.id} className="flex items-center gap-3 bg-sky-50 rounded-2xl px-4 py-3">
              <span className="text-sky-500 font-bold text-sm w-6 flex-shrink-0">{p.id}.</span>
              <p className="text-gray-700 flex-1">
                {p.sentence.replace('___', revealedBlanks.has(p.id) ? `【${p.blanks[0]}】` : '___')}
              </p>
              <button
                onClick={() => toggleBlank(p.id)}
                className="text-xs text-sky-500 hover:text-sky-700 font-semibold flex-shrink-0"
              >
                {revealedBlanks.has(p.id) ? '숨기기' : '정답'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
