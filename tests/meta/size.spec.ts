import { describe, expect, it } from 'vitest';

import { files, read } from './tree';

/**
 * Reads `guidelines/rules/one-file-one-job.md`. A file above its split limit
 * fails.
 */

type Kind = {
  readonly name: string;
  readonly pattern: RegExp;
  readonly split: number;
};

const KINDS: readonly Kind[] = [
  {
    name: 'Type declaration',
    pattern: /^src\/utils\/[^/]+\/(?:[^/]+\/)*types\/[^/]+\.ts$/,
    split: 200,
  },
  {
    name: 'Component',
    pattern: /^src\/components\/.*\.tsx$/,
    split: 280,
  },
  {
    name: 'Route module',
    pattern: /^src\/routes\/.*\.tsx?$/,
    split: 220,
  },
  {
    name: 'Util module',
    pattern: /^src\/utils\/.*\.ts$/,
    split: 200,
  },
];

/** Lines that carry code. A blank line and a comment line are free. */
function codeLines(path: string): number {
  let count = 0;
  let inBlock = false;
  for (const raw of read(path).split('\n')) {
    const text = raw.trim();
    if (inBlock) {
      if (text.includes('*/')) {
        inBlock = false;
      }
      continue;
    }
    if (text.startsWith('/*')) {
      if (!text.includes('*/')) {
        inBlock = true;
      }
      continue;
    }
    if (text === '' || text.startsWith('//')) {
      continue;
    }
    count += 1;
  }
  return count;
}

function kindOf(path: string): Kind | null {
  return KINDS.find((kind) => kind.pattern.test(path)) ?? null;
}

const sources = files('src', ['.ts', '.tsx']).filter(
  (path) => !path.endsWith('.d.ts'),
);

describe('file size', () => {
  it('keeps every source file inside its split limit', () => {
    const bad: string[] = [];

    for (const path of sources) {
      const kind = kindOf(path);
      if (!kind) {
        continue;
      }
      const lines = codeLines(path);
      if (lines > kind.split) {
        bad.push(
          `${path} has ${String(lines)} code lines. The ${kind.name} limit is ${String(kind.split)}.`,
        );
      }
    }

    expect(bad).toEqual([]);
  });
});
