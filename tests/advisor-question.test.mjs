import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

// Pure checks for the question sent to SchoolsAI; no database or network is needed.
const dir = await mkdtemp(join(tmpdir(), 'estatein-question-'));
try {
  const out = join(dir, 'question.mjs');
  await build({ entryPoints: ['lib/advisor-question.ts'], outfile: out, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent' });
  const { buildAdvisorQuestion, MAX_QUESTION_LENGTH } = await import(pathToFileURL(out));
  const contextOf = (question) => JSON.parse(question.split('\n').at(-1));
  const row = (n, description = 'Nice home') => ({ id: `id-${n}`, slug: `home-${n}`, title: `Home ${n}`, price: n, areaSqm: 96, description, imageUrl: '/a.png', videoUrl: null });

  assert.deepEqual(buildAdvisorQuestion('hi'), { question: 'hi' });

  const focused = buildAdvisorQuestion('How big?', { focusedProperty: row(1) });
  assert.equal(focused.shownResults, undefined);
  assert(focused.question.startsWith('How big?\n\n'));
  assert.equal(contextOf(focused.question).focusedProperty.areaSqm, 96);
  assert.equal(contextOf(focused.question).focusedProperty.hasVideo, false);
  assert.doesNotMatch(focused.question, /\b(image|photo|video)s?\b/i);

  const long = buildAdvisorQuestion('x'.repeat(4000), { searchResults: Array.from({ length: 20 }, (_, n) => ({ ...row(n, 'd'.repeat(800)), address: 'a'.repeat(400) })) });
  assert(long.question.length <= MAX_QUESTION_LENGTH);
  const sent = contextOf(long.question);
  assert.equal(sent.searchResults.length, long.shownResults);
  assert(long.shownResults > 0 && long.shownResults < 20);
  assert.equal(sent.omittedResults, 20 - long.shownResults);
  assert.equal(sent.searchResults[0].slug, 'home-0');

  const medium = buildAdvisorQuestion('list', { searchResults: Array.from({ length: 12 }, (_, n) => row(n, 'd'.repeat(800))) });
  assert.equal(medium.shownResults, 12, 'shortens descriptions before dropping results');
  assert(medium.question.length <= MAX_QUESTION_LENGTH);

  assert.equal(buildAdvisorQuestion('none', { searchResults: [] }).shownResults, 0);
  console.log('PASS: search context stays within the question limit and matches the cards shown.');
} finally { await rm(dir, { recursive: true, force: true }); }
