import { describe, expect, it } from 'vitest';

import { components, source } from './parse';
import { childFiles, files, folders, kebab, stem } from './tree';

/**
 * Reads `guidelines/structure/naming.md` and
 * `guidelines/structure/folders.md`.
 */

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+)*$/;
const BANNED = new Set(['utils', 'common', 'helpers', 'types', 'misc']);

/** A folder that reaches this many files groups them into subfolders. */
const FILES_IN_FOLDER = 8;

const naming = files('src', ['.ts', '.tsx', '.css']);

describe('file names', () => {
  it('uses kebab case', () => {
    const bad = naming.filter((path) => !KEBAB.test(stem(path)));
    expect(bad).toEqual([]);
  });

  it('uses no banned stem', () => {
    const bad = files('src', ['.ts', '.tsx']).filter(
      (path) => BANNED.has(stem(path)) && !path.startsWith('src/types/'),
    );
    expect(bad).toEqual([]);
  });
});

describe('components', () => {
  it('names every named component after its file', () => {
    const bad: string[] = [];
    for (const path of files('src/components', ['.tsx'])) {
      const names = components(source(path));
      const [only] = names;
      if (!only) {
        continue;
      }
      if (names.length > 1) {
        bad.push(`${path} exports ${names.join(', ')}`);
        continue;
      }
      if (stem(path) !== kebab(only)) {
        bad.push(`${path} should be ${kebab(only)}.tsx`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('folders', () => {
  it('holds no more than eight files', () => {
    const bad = folders('src')
      .map((dir) => ({ dir, count: childFiles(dir).length }))
      .filter(({ count }) => count > FILES_IN_FOLDER)
      .map(({ dir, count }) => `${dir} has ${String(count)} files`);
    expect(bad).toEqual([]);
  });
});
