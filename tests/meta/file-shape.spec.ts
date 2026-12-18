import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import { isExported, source } from './parse';
import { files } from './tree';

/**
 * Reads `guidelines/structure/file-shape.md`.
 */

const paths = files('src', ['.ts', '.tsx']).filter(
  (path) => !path.endsWith('.d.ts'),
);

describe('module shape', () => {
  it('puts every import before the first statement', () => {
    const bad: string[] = [];
    for (const path of paths) {
      const statements = source(path).statements;
      const first = statements.findIndex(
        (node) => !ts.isImportDeclaration(node),
      );
      if (first === -1) {
        continue;
      }
      if (statements.slice(first).some((node) => ts.isImportDeclaration(node))) {
        bad.push(path);
      }
    }
    expect(bad).toEqual([]);
  });

  it('declares the return type of an exported function', () => {
    const bad: string[] = [];
    for (const path of paths) {
      for (const node of source(path).statements) {
        if (!ts.isFunctionDeclaration(node) || !node.name) {
          continue;
        }
        if (isExported(node) && !node.type) {
          bad.push(`${path}: ${node.name.text}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('names a props type with a Props suffix', () => {
    const bad: string[] = [];
    for (const path of paths.filter((file) => file.endsWith('.tsx'))) {
      const text = source(path).getText();
      for (const match of text.matchAll(/component\$<([^>]+)>/g)) {
        const name = (match[1] ?? '').trim();
        if (name !== '' && !name.endsWith('Props')) {
          bad.push(`${path}: ${name}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
