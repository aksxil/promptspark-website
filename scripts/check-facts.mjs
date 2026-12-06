// Optional: compares content/site-facts.ts and content/sample-prompts.ts with the app's LIVE online library
// (Supabase published_prompts, the same public, read-only endpoint the app uses). Read-only; nothing is written.
// Uses SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY, or reads EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
// from the app checkout's .env.local (default ../AiPhoto, or set APP_REPO). Skips when neither is available.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

function appEnv() {
  const file = join(resolve(process.env.APP_REPO ?? join(process.cwd(), '..', 'AiPhoto')), '.env.local');
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .filter((l) => /^\w+=/.test(l))
      .map((l) => {
        const i = l.indexOf('=');
        return [l.slice(0, i), l.slice(i + 1).trim().replace(/^"|"$/g, '')];
      }),
  );
}

const env = appEnv();
const url = process.env.SUPABASE_URL ?? env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.log('check-facts: no Supabase URL or publishable key found; skipped.');
  process.exit(0);
}

const res = await fetch(`${url}/rest/v1/published_prompts?select=id,category_id,access,prompt_text&order=id`, {
  headers: { apikey: key, Authorization: `Bearer ${key}`, Range: '0-4999' },
});
if (!res.ok) {
  console.error(`check-facts: live library request failed (HTTP ${res.status}).`);
  process.exit(1);
}
const prompts = await res.json();

const counts = {};
for (const p of prompts) {
  const c = (counts[p.category_id] ??= { total: 0, free: 0, pro: 0 });
  c.total += 1;
  if (p.access === 'free') c.free += 1;
  else c.pro += 1;
}

const facts = readFileSync(join(process.cwd(), 'content', 'site-facts.ts'), 'utf8');
const problems = [];
const listed = new Set();
for (const m of facts.matchAll(/\{ id: '([a-z-]+)',[^}]*total: (\d+), free: (\d+), pro: (\d+) \}/g)) {
  const [, id, total, free, pro] = m;
  listed.add(id);
  const c = counts[id];
  if (!c) problems.push(`${id}: no published prompts in the live library`);
  else if (c.total !== +total || c.free !== +free || c.pro !== +pro) problems.push(`${id}: site ${total}/${free}/${pro}, live ${c.total}/${c.free}/${c.pro}`);
}
for (const id of Object.keys(counts)) if (!listed.has(id)) problems.push(`${id}: live category missing from the site (${counts[id].total} prompts)`);

const samples = readFileSync(join(process.cwd(), 'content', 'sample-prompts.ts'), 'utf8');
for (const m of samples.matchAll(/id: '([a-z]+-\d+)',[\s\S]*?text: '((?:[^'\\]|\\.)*)'/g)) {
  const p = prompts.find((x) => x.id === m[1]);
  if (!p) problems.push(`sample ${m[1]}: not in the live library`);
  else if (p.access !== 'free') problems.push(`sample ${m[1]}: is a PRO prompt and must not be published`);
  else if (p.prompt_text !== m[2].replace(/\\'/g, "'")) problems.push(`sample ${m[1]}: text differs from the live library`);
}

if (problems.length) {
  console.error(`check-facts: ${problems.length} difference(s)\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`check-facts: ${prompts.length} prompts in ${Object.keys(counts).length} categories and all samples match the live library (Free only).`);
