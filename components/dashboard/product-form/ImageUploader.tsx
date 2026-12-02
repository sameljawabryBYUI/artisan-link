'use client';

import { useEffect, useState } from 'react';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleChange(selectedFile: File | null, input: HTMLInputElement) {
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (selectedFile && !ACCEPTED_TYPES.includes(selectedFile.type)) {
      setFile(null);
      input.value = '';
      setError('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (selectedFile && selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      input.value = '';
      setError('Choose an image smaller than 5 MB.');
      return;
    }
    setFile(selectedFile);
    if (selectedFile) setPreviewUrl(URL.createObjectURL(selectedFile));
  }

  return (
    <div>
      <label htmlFor="product-image" className="mb-1.5 block text-sm font-semibold text-[#1b2433]">
        Product image
      </label>
      <input
        id="product-image"
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'product-image-error' : 'product-image-hint'}
        onChange={(event) =>
          handleChange(event.currentTarget.files?.[0] ?? null, event.currentTarget)
        }
        className="block min-h-11 w-full rounded-lg border border-[#d9dde4] bg-white text-sm text-[#586274] file:mr-3 file:min-h-11 file:border-0 file:bg-[#e8edf6] file:px-3 file:font-semibold file:text-[#24427a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24427a]"
      />
      {error ? (
        <p id="product-image-error" className="mt-1.5 text-sm text-[#a23b32]">
          {error}
        </p>
      ) : (
        <p id="product-image-hint" className="mt-1.5 text-sm text-[#586274]">
          JPG, PNG, or WebP, up to 5 MB. Images can be previewed but are not saved by the current
          product API.
        </p>
      )}
      {previewUrl && (
        <div className="mt-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={`Preview of ${file?.name ?? 'selected product image'}`}
            className="h-40 w-40 rounded-lg border border-[#d9dde4] object-cover"
          />
        </div>
      )}
    </div>
  );
}
