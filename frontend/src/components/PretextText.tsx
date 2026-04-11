'use client';

import { useState, useEffect, useRef } from 'react';

interface PretextTextProps {
  text: string;
  font?: string;
  lineHeight?: number;
  containerWidth: number;
  jellyX: number;
  jellyY: number;
  jellySize: number;
}

const JELLY_PADDING = 18;

type LineEntry = { text: string; indent: number };

export default function PretextText({
  text,
  font = 'italic 16px var(--font-geist-sans), Inter, sans-serif',
  lineHeight = 30,
  containerWidth,
  jellyX,
  jellyY,
  jellySize,
}: PretextTextProps) {
  const [lines, setLines] = useState<LineEntry[]>([]);
  const preparedRef = useRef<unknown>(null);
  const lastFontRef = useRef<string>('');

  useEffect(() => {
    // Dynamic import ensures Pretext's canvas code NEVER runs server-side
    let cancelled = false;

    import('@chenglou/pretext').then(({ prepareWithSegments, layoutNextLineRange, materializeLineRange }) => {
      if (cancelled) return;

      // Re-prepare only when text or font changes
      if (lastFontRef.current !== font || !preparedRef.current) {
        preparedRef.current = prepareWithSegments(text, font);
        lastFontRef.current = font;
      }

      const prepared = preparedRef.current as ReturnType<typeof prepareWithSegments>;
      const result: LineEntry[] = [];

      let cursor = { segmentIndex: 0, graphemeIndex: 0 };
      let currentY = 0;

      const jellyLeft = jellyX - JELLY_PADDING;
      const jellyRight = jellyX + jellySize + JELLY_PADDING;
      const jellyTop = jellyY - JELLY_PADDING;
      const jellyBottom = jellyY + jellySize + JELLY_PADDING;

      while (true) {
        const lineTop = currentY;
        const lineBottom = currentY + lineHeight;
        const overlaps = lineBottom > jellyTop && lineTop < jellyBottom;

        let maxWidth = containerWidth;
        let indent = 0;

        if (overlaps && jellySize > 0) {
          if (jellyX < containerWidth / 2) {
            indent = Math.max(0, jellyRight);
            maxWidth = Math.max(60, containerWidth - indent);
          } else {
            maxWidth = Math.max(60, jellyLeft);
          }
        }

        const range = layoutNextLineRange(prepared, cursor, maxWidth);
        if (range === null) break;

        const line = materializeLineRange(prepared, range);
        result.push({ text: line.text, indent });
        cursor = range.end;
        currentY += lineHeight;

        if (result.length > 800) break;
      }

      if (!cancelled) setLines(result);
    });

    return () => { cancelled = true; };
  }, [text, font, containerWidth, jellyX, jellyY, jellySize, lineHeight]);

  // During SSR / before Pretext loads: render plain reflowed text
  if (lines.length === 0) {
    return (
      <p
        style={{
          font,
          lineHeight: `${lineHeight}px`,
          color: 'rgb(156, 163, 175)',
          width: containerWidth,
        }}
      >
        {text}
      </p>
    );
  }

  return (
    <div
      style={{
        font,
        lineHeight: `${lineHeight}px`,
        width: containerWidth,
        color: 'rgb(156, 163, 175)',
        userSelect: 'none',
      }}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            paddingLeft: line.indent,
            whiteSpace: 'pre',
            transition: 'padding-left 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)',
            letterSpacing: '-0.01em',
            opacity: line.text ? 1 : 0
          }}
        >
          {line.text || '\u00A0'}
        </div>
      ))}
    </div>
  );
}
