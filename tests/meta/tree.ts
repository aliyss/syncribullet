import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The project root, whatever the current working directory. */
export const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** Every file under `dir` whose name ends with one of the extensions. */
export function files(dir: string, extensions: readonly string[]): string[] {
  const found: string[] = [];
  if (!existsSync(join(ROOT, dir))) {
    return found;
  }
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (entry.name.startsWith('.')) {
      continue;
    }
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      found.push(...files(path, extensions));
      continue;
    }
    if (extensions.some((extension) => entry.name.endsWith(extension))) {
      found.push(path);
    }
  }
  return found;
}

/** Every folder under `dir`, at any depth. */
export function folders(dir: string): string[] {
  const found: string[] = [];
  if (!existsSync(join(ROOT, dir))) {
    return found;
  }
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) {
      continue;
    }
    const path = `${dir}/${entry.name}`;
    found.push(path, ...folders(path));
  }
  return found;
}

/** The file names directly inside one folder. */
export function childFiles(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name);
}

export function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

/** The name of a file without its extension and its kind suffix. */
export function stem(path: string): string {
  return base(path).replace(
    /(\.(worker|spec|test|d))?\.(ts|tsx|css|mjs|js)$/,
    '',
  );
}

function base(path: string): string {
  return path.split('/').pop() ?? path;
}

/** `ReceiversSection` gives `receivers-section`. */
export function kebab(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}
