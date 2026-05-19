'use client';

import { useState } from 'react';
import SubjectSelector from '@/components/SubjectSelector';
import ImageUploader from '@/components/ImageUploader';
import CountSelector from '@/components/CountSelector';
import ProblemCard from '@/components/ProblemCard';
import ConceptSummaryCard from '@/components/ConceptSummaryCard';
import { Subject, GenerateResponse } from '@/types';
import { logger } from '@/lib/logger';

/**
 * 사랑이의 오답노트 메인 페이지
 */
export default function Home() {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'problems' | 'concepts'>('problems');

  /** 문제 생성 요청 */
  const handleGenerate = async () => {
    if (!subject) { setError('과목을 선택해주세요! 📚'); return; }
    if (!imageBase64) { setError('문제 사진을 업로드해주세요! 📷'); return; }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      logger.info(`문제 생성 요청 - 과목: ${subject}, 개수: ${count}`);
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, subject, count }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || '문제 생성에 실패했습니다.');
      }

      const data: GenerateResponse = await res.json();
      setResult(data);
      setActiveTab('problems');
      logger.info('문제 생성 완료');
    } catch (e) {
      const msg = e instanceof Error ? e.message : '알 수 없는 오류가 발생했습니다.';
      setError(msg);
      logger.error('문제 생성 오류:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-200 via-sky-100 to-white py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-3">📝</div>
          <h1 className="text-4xl font-extrabold text-sky-700 tracking-tight">
            사랑이의 오답노트
          </h1>
          <p className="text-sky-500 mt-2 text-base font-medium">
            문제 사진을 올리면 AI가 비슷한 문제를 만들어줘요 ✨
          </p>
        </div>

        {/* 입력 카드 */}
        <div className="bg-white/80 backdrop-blur rounded-3xl shadow-lg p-6 space-y-6 border border-sky-100">
          {/* 과목 선택 */}
          <section>
            <h2 className="text-base font-bold text-gray-600 mb-3">① 과목 선택</h2>
            <SubjectSelector selected={subject} onSelect={setSubject} />
          </section>

          {/* 이미지 업로드 */}
          <section>
            <h2 className="text-base font-bold text-gray-600 mb-3">② 문제 사진 업로드</h2>
            <ImageUploader onImageSelect={(b64) => setImageBase64(b64)} />
          </section>

          {/* 문제 개수 */}
          <section>
            <h2 className="text-base font-bold text-gray-600 mb-3">③ 생성할 문제 개수</h2>
            <CountSelector count={count} onChange={setCount} />
          </section>

          {/* 에러 */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl px-4 py-3 text-sm font-medium text-center">
              ⚠️ {error}
            </div>
          )}

          {/* 생성 버튼 */}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className={`
              w-full py-4 rounded-2xl font-extrabold text-xl text-white
              transition-all duration-200 shadow-md
              ${loading
                ? 'bg-sky-300 cursor-not-allowed'
                : 'bg-sky-500 hover:bg-sky-600 active:scale-95 hover:shadow-lg'}
            `}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
                AI가 문제를 만들고 있어요...
              </span>
            ) : (
              `✨ 문제 ${count}개 생성하기`
            )}
          </button>
        </div>

        {/* 결과 */}
        {result && (
          <div className="mt-8 space-y-4">
            {/* 탭 */}
            <div className="flex gap-2 bg-white/80 rounded-2xl p-1.5 shadow-sm border border-sky-100">
              <button
                onClick={() => setActiveTab('problems')}
                className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all
                  ${activeTab === 'problems' ? 'bg-sky-500 text-white shadow' : 'text-gray-500 hover:text-sky-600'}`}
              >
                📋 생성된 문제 ({result.problems.length}개)
              </button>
              <button
                onClick={() => setActiveTab('concepts')}
                className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all
                  ${activeTab === 'concepts' ? 'bg-sky-500 text-white shadow' : 'text-gray-500 hover:text-sky-600'}`}
              >
                📚 개념 요약 &amp; 빈칸문제
              </button>
            </div>

            {activeTab === 'problems' && (
              <div className="space-y-3">
                {result.problems.map((p) => (
                  <ProblemCard key={p.id} problem={p} />
                ))}
              </div>
            )}

            {activeTab === 'concepts' && (
              <ConceptSummaryCard
                analysis={result.analysis}
                conceptSummary={result.conceptSummary}
              />
            )}
          </div>
        )}

        {/* 푸터 */}
        <p className="text-center text-sky-400 text-xs mt-10">
          사랑이의 오답노트 · AI 문제 생성기 🌟
        </p>
      </div>
    </div>
  );
}
