'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Image from 'next/image';
import { logger } from '@/lib/logger';

interface ImageUploaderProps {
  onImageSelect: (base64: string, preview: string) => void;
}

/**
 * 문제 이미지 업로드 컴포넌트 (드래그앤드롭 및 클릭 업로드 지원)
 */
export default function ImageUploader({ onImageSelect }: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const base64 = result.split(',')[1];
        setPreview(result);
        onImageSelect(base64, result);
        logger.info('이미지 업로드 완료:', file.name);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 1,
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          border-4 border-dashed rounded-3xl p-8 text-center cursor-pointer
          transition-all duration-200 min-h-[200px] flex flex-col items-center justify-center
          ${isDragActive ? 'border-sky-500 bg-sky-100' : 'border-sky-300 bg-white hover:bg-sky-50'}
        `}
      >
        <input {...getInputProps()} />
        {preview ? (
          <div className="relative w-full max-h-64">
            <Image src={preview} alt="업로드된 문제" width={600} height={400} className="object-contain rounded-2xl mx-auto max-h-64 w-auto" />
            <p className="text-sm text-sky-500 mt-3 font-medium">📸 클릭하거나 드래그해서 다른 이미지로 교체</p>
          </div>
        ) : (
          <>
            <div className="text-6xl mb-4">📷</div>
            <p className="text-xl font-bold text-sky-600">
              {isDragActive ? '여기에 놓으세요!' : '문제 사진을 올려주세요'}
            </p>
            <p className="text-sm text-gray-400 mt-2">클릭하거나 드래그앤드롭 · JPG, PNG, WEBP</p>
          </>
        )}
      </div>
    </div>
  );
}
