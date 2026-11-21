import { execFileSync } from 'child_process';

/**
 * Last commit date (YYYY-MM-DD) touching any of the given files, or undefined if untracked.
 * CI must check out full history (fetch-depth: 0) for this to be accurate.
 */
export function gitLastModified(...files: string[]): string | undefined {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { encoding: 'utf-8' }).trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}
