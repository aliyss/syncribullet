import { dirname, join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { modules, source } from './parse';
import { files } from './tree';

/**
 * Reads `guidelines/stack/boundaries.md`.
 */

const DENIED: Record<string, readonly string[]> = {
  components: ['~/routes'],
  utils: ['~/components', '~/routes', '@builder.io/qwik'],
};

function deniedFor(folder: string, module: string): boolean {
  const prefixes = DENIED[folder] ?? [];
  return prefixes.some(
    (prefix) => module === prefix || module.startsWith(`${prefix}/`),
  );
}

/** The first folder under `src`, or null for a file outside `src`. */
function topFolder(path: string): string | null {
  const parts = path.split('/');
  if (parts[0] !== 'src' || parts.length < 3) {
    return null;
  }
  return parts[1];
}

/** The `src` path that a relative import points at, or null. */
function resolve(path: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) {
    return null;
  }
  const joined = join(dirname(path), specifier).split('\\').join('/');
  return joined.startsWith('src/') ? joined : null;
}

function scan(dir: string, extensions: readonly string[]): string[] {
  const bad: string[] = [];
  const folder = dir.replace('src/', '');
  for (const path of files(dir, extensions)) {
    for (const module of modules(source(path))) {
      if (deniedFor(folder, module)) {
        bad.push(`${path} imports ${module}`);
      }
    }
  }
  return bad;
}

describe('boundaries', () => {
  it('keeps a component away from a route', () => {
    expect(scan('src/components', ['.ts', '.tsx'])).toEqual([]);
  });

  it('keeps a util module away from a component, a route, and Qwik', () => {
    expect(scan('src/utils', ['.ts'])).toEqual([]);
  });

  it('keeps a relative parent import inside its top-level folder', () => {
    const bad: string[] = [];
    for (const path of files('src', ['.ts', '.tsx'])) {
      if (path.endsWith('.d.ts')) {
        continue;
      }
      const top = topFolder(path);
      if (top === null) {
        continue;
      }
      for (const module of modules(source(path))) {
        const target = resolve(path, module);
        if (target === null) {
          continue;
        }
        if (topFolder(target) !== top) {
          bad.push(`${path} imports ${module}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('keeps a declaration away from a value', () => {
    const bad: string[] = [];
    for (const path of files('src/types', ['.ts'])) {
      for (const module of modules(source(path))) {
        if (module.startsWith('~') || module.startsWith('.')) {
          bad.push(`${path} imports ${module}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
