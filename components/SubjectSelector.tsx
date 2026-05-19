'use client';

import { Subject } from '@/types';

interface SubjectSelectorProps {
  selected: Subject | null;
  onSelect: (subject: Subject) => void;
}

const subjects: { name: Subject; emoji: string; color: string }[] = [
  { name: '국어', emoji: '📖', color: 'bg-pink-200 border-pink-400 hover:bg-pink-300' },
  { name: '영어', emoji: '🌍', color: 'bg-purple-200 border-purple-400 hover:bg-purple-300' },
  { name: '수학', emoji: '📐', color: 'bg-yellow-200 border-yellow-400 hover:bg-yellow-300' },
  { name: '과학', emoji: '🔬', color: 'bg-green-200 border-green-400 hover:bg-green-300' },
  { name: '역사', emoji: '🏛️', color: 'bg-orange-200 border-orange-400 hover:bg-orange-300' },
];

/**
 * 과목 선택 버튼 컴포넌트
 */
export default function SubjectSelector({ selected, onSelect }: SubjectSelectorProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {subjects.map((subj) => (
        <button
          key={subj.name}
          onClick={() => onSelect(subj.name)}
          className={`
            px-5 py-3 rounded-2xl border-2 font-bold text-gray-700 text-lg
            transition-all duration-200 shadow-sm
            ${subj.color}
            ${selected === subj.name ? 'ring-4 ring-sky-400 scale-105 shadow-md' : ''}
          `}
        >
          <span className="mr-2">{subj.emoji}</span>
          {subj.name}
        </button>
      ))}
    </div>
  );
}
