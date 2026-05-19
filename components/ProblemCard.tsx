'use client';

import { useState } from 'react';
import { GeneratedProblem } from '@/types';

interface ProblemCardProps {
  problem: GeneratedProblem;
}

/**
 * 생성된 문제 카드 컴포넌트 (정답 토글 기능 포함)
 */
export default function ProblemCard({ problem }: ProblemCardProps) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div className="bg-white rounded-3xl shadow-sm border-2 border-sky-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <span className="bg-sky-400 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm flex-shrink-0">
          {problem.id}
        </span>
        <div className="flex-1">
          <p className="text-gray-800 font-medium leading-relaxed">{problem.question}</p>

          {problem.options && problem.options.length > 0 && (
            <ul className="mt-3 space-y-1">
              {problem.options.map((opt, i) => (
                <li key={i} className="text-sm text-gray-600 bg-sky-50 rounded-xl px-3 py-1.5">
                  {opt}
                </li>
              ))}
            </ul>
          )}

          {problem.hint && (
            <p className="text-xs text-amber-600 bg-amber-50 rounded-xl px-3 py-1.5 mt-2">
              💡 힌트: {problem.hint}
            </p>
          )}

          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className="mt-3 text-sm font-semibold text-sky-500 hover:text-sky-700 transition-colors"
          >
            {showAnswer ? '🙈 정답 숨기기' : '👀 정답 보기'}
          </button>

          {showAnswer && (
            <div className="mt-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-green-700 font-semibold text-sm">
              ✅ 정답: {problem.answer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
