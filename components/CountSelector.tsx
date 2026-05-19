'use client';

interface CountSelectorProps {
  count: number;
  onChange: (count: number) => void;
}

const counts = [3, 5, 10, 15, 20];

/**
 * 생성할 문제 개수 선택 컴포넌트
 */
export default function CountSelector({ count, onChange }: CountSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center items-center">
      <span className="text-gray-600 font-medium mr-1">문제 개수:</span>
      {counts.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`
            w-12 h-12 rounded-full font-bold text-lg border-2 transition-all duration-200
            ${count === n
              ? 'bg-sky-500 border-sky-500 text-white scale-110 shadow-md'
              : 'bg-white border-sky-300 text-sky-600 hover:bg-sky-100'}
          `}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
