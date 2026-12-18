import ts from 'typescript';

import { read } from './tree';

export function source(path: string): ts.SourceFile {
  const kind = path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  return ts.createSourceFile(
    path,
    read(path),
    ts.ScriptTarget.Latest,
    true,
    kind,
  );
}

/** Every module a file imports or re-exports. */
export function modules(file: ts.SourceFile): string[] {
  const found: string[] = [];
  for (const node of file.statements) {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      found.push(node.moduleSpecifier.text);
    }
    if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      found.push(node.moduleSpecifier.text);
    }
  }
  return found;
}

/** The name of every component a file exports. */
export function components(file: ts.SourceFile): string[] {
  const found: string[] = [];
  for (const node of file.statements) {
    if (!ts.isVariableStatement(node)) {
      continue;
    }
    const exported =
      node.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
      ) ?? false;
    if (!exported) {
      continue;
    }
    for (const declaration of node.declarationList.declarations) {
      const call = declaration.initializer;
      if (
        ts.isIdentifier(declaration.name) &&
        call &&
        ts.isCallExpression(call) &&
        ts.isIdentifier(call.expression) &&
        call.expression.text === 'component$'
      ) {
        found.push(declaration.name.text);
      }
    }
  }
  return found;
}

/** Whether a declaration carries the export keyword. */
export function isExported(node: ts.Node): boolean {
  if (!ts.canHaveModifiers(node)) {
    return false;
  }
  return (ts.getModifiers(node) ?? []).some(
    (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
  );
}
