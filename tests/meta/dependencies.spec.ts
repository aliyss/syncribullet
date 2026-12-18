import { describe, expect, it } from 'vitest';

import { files, read } from './tree';

/**
 * Reads `guidelines/stack/libraries.md`, `guidelines/README.md`, and
 * `guidelines/rules/ste100.md`.
 */

/** Every guideline document stays inside this many lines. */
const DOC_MAX_LINES = 120;

type Package = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

const pkg = JSON.parse(read('package.json')) as Package;
const declared = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.devDependencies ?? {}),
];

const libraries = read('guidelines/stack/libraries.md');
const documented = new Set(
  [...libraries.matchAll(/`([^`]+)`/g)].map((match) => match[1] ?? ''),
);

function isDocumented(name: string): boolean {
  if (documented.has(name)) {
    return true;
  }
  const scope = name.startsWith('@') ? name.split('/')[0] : name;
  return scope ? documented.has(scope) : false;
}

describe('dependencies', () => {
  it('has a row in the libraries document', () => {
    expect(declared.filter((name) => !isDocumented(name))).toEqual([]);
  });
});

describe('guidelines', () => {
  const readme = read('guidelines/README.md');
  const docs = files('guidelines', ['.md']).filter(
    (path) => !path.endsWith('README.md'),
  );

  it('lists every document in the map', () => {
    const bad = docs.filter((path) => {
      const name = path.replace('guidelines/', '').replace(/\.md$/, '');
      return !readme.includes(`\`${name}\``);
    });
    expect(bad).toEqual([]);
  });

  it('keeps every document inside its split trigger', () => {
    const bad = docs.filter(
      (path) => read(path).split('\n').length > DOC_MAX_LINES,
    );
    expect(bad).toEqual([]);
  });
});
