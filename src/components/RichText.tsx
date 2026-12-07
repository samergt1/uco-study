'use client';

import { useMemo } from 'react';
import { renderRichMarkdown } from '@/lib/render-rich-text';

interface RichTextProps {
  content: string;
  className?: string;
}

export function RichText({ content, className = '' }: RichTextProps) {
  const html = useMemo(() => renderRichMarkdown(content), [content]);

  return (
    <div
      className={`rich-study-content ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
