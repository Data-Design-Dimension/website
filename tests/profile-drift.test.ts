/**
 * Drift checks for who-I-am copy. PROFILE (src/lib/profile.ts) is the one
 * source for the bio, current title and organization; dated job history
 * lives only in the resume PDF. These tests fail when a surface disagrees
 * with PROFILE or when past titles and date ranges creep back into the site.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { PROFILE, RETIRED_TITLES } from '../src/lib/profile';

const ROOT = path.resolve(__dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const TEXT = /\.(ts|astro|svelte|md|mdx|ya?ml|txt|json|html)$/;
const ALLOWED = new Set(['src/lib/profile.ts']);
function sourceFiles(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(rel);
    return TEXT.test(e.name) && !ALLOWED.has(rel) ? [rel] : [];
  });
}
const files = [...sourceFiles('src'), ...sourceFiles('public')];

// "May 2022 – Jan 2026", "since Jan 2026": employment ranges, not post dates.
const MONTH = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?\\s+20\\d\\d';
const JOB_RANGE = new RegExp(`(?:since\\s+${MONTH}|${MONTH}\\s*[–—-]\\s*(?:${MONTH}|present))`, 'i');

describe('profile drift', () => {
  it('llms.txt opens with the PROFILE bio, word for word', () => {
    const quote = read('public/llms.txt').match(/^> (.+)$/m)?.[1];
    expect(quote).toBe(PROFILE.bio);
  });

  it('llms.txt states the current role from PROFILE', () => {
    expect(read('public/llms.txt')).toContain(
      `- Role: ${PROFILE.jobTitle}, ${PROFILE.organization.name} (${PROFILE.organization.alternateName})`,
    );
  });

  it('the page description fits a search result', () => {
    expect(PROFILE.summary.length).toBeLessThanOrEqual(160);
  });

  it('the home page title leads with the name and fits a search result', () => {
    expect(PROFILE.pageTitle.startsWith(PROFILE.name)).toBe(true);
    expect(PROFILE.pageTitle.length).toBeLessThanOrEqual(60);
  });

  it('page metadata and structured data read from PROFILE', () => {
    const base = read('src/layouts/Base.astro');
    expect(base).toMatch(/title = PROFILE\.pageTitle/);
    expect(base).toMatch(/description = PROFILE\.summary/);
    expect(base).toMatch(/PROFILE\.bio/);
    expect(base).toMatch(/PROFILE\.knowsAbout/);
    expect(base).toMatch(/PROFILE\.jobTitle/);
  });

  it('the bio text is written down only once', () => {
    const phrase = PROFILE.bio.slice(0, 50);
    const copies = files.filter((f) => read(f).includes(phrase));
    expect(copies).toEqual(['public/llms.txt']);
  });

  it.each(files)('%s names no past job title', (f) => {
    const text = read(f);
    for (const title of RETIRED_TITLES) expect(text).not.toContain(title);
  });

  it.each(files)('%s has no employment date range (the resume holds those)', (f) => {
    expect(read(f)).not.toMatch(JOB_RANGE);
  });
});
