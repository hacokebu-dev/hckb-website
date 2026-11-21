// Pure helpers shared by the browser bundle and the Vite content plugin (no Node/DOM APIs).

export function parseFrontmatter(rawContent: string): { data: Record<string, string>; content: string } {
  const lines = rawContent.split('\n');
  const data: Record<string, string> = {};
  let content = rawContent;

  if (lines[0]?.trim() === '---') {
    let endIndex = -1;
    for (let i = 1; i < lines.length; i++) {
      if (lines[i]?.trim() === '---') {
        endIndex = i;
        break;
      }
      const line = lines[i];
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const key = line.substring(0, colonIndex).trim();
        let value = line.substring(colonIndex + 1).trim();
        // Remove surrounding quotes if present
        if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        data[key] = value;
      }
    }
    if (endIndex > 0) {
      content = lines.slice(endIndex + 1).join('\n').trim();
    }
  }

  return { data, content };
}

/** Plain-text excerpt of a markdown body, used as a description fallback. */
export function markdownExcerpt(markdown: string, maxLength = 155): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length <= maxLength ? plain : `${plain.slice(0, maxLength).trim()}...`;
}

/**
 * Parses content dates into { year, month, day }.
 * Supports "26년 3월 12일", "2026년 3월 12일", "2026년 3월", "Mar 12, 2026", "March 2026".
 */
export function parseContentDate(dateString: string): { year: number; month: number; day: number } | null {
  const trimmed = dateString.trim();

  const koMatch = trimmed.match(/^(\d{2,4})년\s*(\d{1,2})월(?:\s*(\d{1,2})일)?$/);
  if (koMatch) {
    const rawYear = Number.parseInt(koMatch[1], 10);
    return {
      year: rawYear < 100 ? 2000 + rawYear : rawYear,
      month: Number.parseInt(koMatch[2], 10),
      day: koMatch[3] ? Number.parseInt(koMatch[3], 10) : 1,
    };
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return { year: parsed.getFullYear(), month: parsed.getMonth() + 1, day: parsed.getDate() };
}

/** Sortable timestamp (0 when unparseable). */
export function contentDateToTimestamp(dateString: string): number {
  const d = parseContentDate(dateString);
  return d ? Date.UTC(d.year, d.month - 1, d.day) : 0;
}

/** ISO 8601 date (YYYY-MM-DD) for structured data, or undefined when unparseable. */
export function contentDateToIso(dateString: string): string | undefined {
  const d = parseContentDate(dateString);
  if (!d) return undefined;
  return `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
}

/** First image path in a markdown body (markdown or HTML <img>), used as an og:image fallback. */
export function firstImage(markdown: string): string | undefined {
  const md = markdown.match(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/);
  const html = markdown.match(/<img[^>]+src\s*=\s*["']([^"']+)["']/);
  const candidates = [md?.index ?? Infinity, html?.index ?? Infinity];
  if (candidates[0] === Infinity && candidates[1] === Infinity) return undefined;
  const src = candidates[0] < candidates[1] ? md![1] : html![1];
  // Store badges are not representative images
  return /\/assets\/dl[^/]*\.(png|webp)$/.test(src) ? undefined : src;
}
