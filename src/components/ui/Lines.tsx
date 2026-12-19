import type { CSSProperties } from 'react';

/**
 * Authored lines for display headings. Each line is its own mask (`.line > span`,
 * globals.css) so it can rise from behind its baseline. `aside` adds a final line in
 * the italic aside voice: the statement, then the remark.
 */
export function Lines({ lines, aside }: { lines: readonly string[]; aside?: string }) {
  return (
    <>
      {lines.map((text, i) => (
        <span key={text} className="line" style={{ '--i': i } as CSSProperties}>
          {/* The trailing space keeps the lines separate words for screen readers and copy/paste. */}
          <span>{text} </span>
        </span>
      ))}
      {aside ? (
        <span className="line aside" style={{ '--i': lines.length } as CSSProperties}>
          <span>{aside}</span>
        </span>
      ) : null}
    </>
  );
}
