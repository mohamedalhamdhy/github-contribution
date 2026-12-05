import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { parseArgs } from 'node:util';
import { makePlan, timestamp } from './plan.ts';

const DEFAULTS = { start: '2026-11-18', end: '2026-12-05', min: '5', max: '29', seed: 'hmd-nov-dec-2026', output: 'generated-history' };
// Do not inherit Git environment overrides that could redirect writes to another repo.
const gitEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.toUpperCase().startsWith('GIT_')));

function git(args: string[], cwd: string, extraEnv: Record<string, string> = {}): string {
  const result = spawnSync('git', args, { cwd, env: { ...gitEnv, ...extraEnv }, encoding: 'utf8', windowsHide: true, shell: false });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Git command failed (${args[0]}): ${(result.stderr || result.stdout || 'unknown error').trim()}`);
  return result.stdout.trim();
}

function identity(name: string, email: string): void {
  if (!name.trim() || /[\r\n<>\x00-\x1f]/.test(name)) throw new Error('Provide a valid author name with --name.');
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || /[\x00-\x1f]/.test(email)) throw new Error('Provide a valid author email with --email.');
}

function main(): void {
  const { values, positionals } = parseArgs({
    allowPositionals: true, strict: true,
    options: {
      start: { type: 'string' }, end: { type: 'string' }, min: { type: 'string' }, max: { type: 'string' }, seed: { type: 'string' }, output: { type: 'string' },
      name: { type: 'string' }, email: { type: 'string' }, help: { type: 'boolean', short: 'h' }
    }
  });
  const mode = positionals[0];
  if (values.help || !mode) {
    console.log('Usage: npm run preview | npm run generate -- --name "Name" --email "email@example.com"\nOptions: --start YYYY-MM-DD --end YYYY-MM-DD --min 5 --max 29 --seed TEXT --output DIRECTORY\nGenerates explicitly synthetic history in a new local repository only. No automatic push.');
    return;
  }
  if (positionals.length !== 1 || !['preview', 'generate'].includes(mode)) throw new Error('Choose preview or generate.');
  const settings = { ...DEFAULTS, ...values };
  const plan = makePlan(settings.start, settings.end, Number(settings.min), Number(settings.max), settings.seed);
  const total = plan.reduce((sum, day) => sum + day.count, 0);
  console.log('Synthetic contribution plan (Dubai time, UTC+04:00)');
  console.log(`Seed: ${settings.seed}`);
  for (const day of plan) console.log(`${day.date}  ${String(day.count).padStart(2)}  ${'#'.repeat(day.count)}`);
  console.log(`${plan.length} days | ${total} synthetic commits`);
  if (mode === 'preview') return;

  // Do not create timestamps in the future.
  const last = plan[plan.length - 1];
  if (Date.parse(timestamp(last.date, last.count - 1, last.count)) > Date.now()) throw new Error('Planned commit timestamp is in the future. Choose an earlier end date or run after 18:00 Dubai time.');
  const name = values.name ?? 'Synthetic History Lab';
  const email = values.email ?? 'synthetic@example.invalid';
  if (Boolean(values.name) !== Boolean(values.email)) throw new Error('Supply both --name and --email, or neither for a local synthetic identity.');
  identity(name, email);
  git(['--version'], process.cwd());
  const target = resolve(settings.output);
  // Atomic refusal if the destination already exists; no reuse or deletion.
  mkdirSync(target, { recursive: false });
  try {
    git(['init', '--initial-branch=main', '--template='], target);
    git(['config', '--local', 'user.name', name], target);
    git(['config', '--local', 'user.email', email], target);
    writeFileSync(join(target, 'README.md'), '# Synthetic contribution history\n\nThis repository contains machine-generated, backdated Git commits for testing contribution visualization and Git metadata. It is not a record of actual daily software development.\n\n' + `Date range: ${settings.start} to ${settings.end}\n\nSeed: ${settings.seed.replace(/[\r\n]/g, ' ')}\n\nPlanned commits: ${total}\n`, { flag: 'wx' });
    const log = join(target, 'activity.csv');
    writeFileSync(log, 'timestamp,kind,sequence\n', { flag: 'wx' });
    let sequence = 0;
    for (const day of plan) {
      for (let i = 0; i < day.count; i++) {
        const date = timestamp(day.date, i, day.count);
        sequence++;
        appendFileSync(log, `${date},synthetic,${sequence}\n`);
        git(['add', '--', 'README.md', 'activity.csv'], target);
        git(['-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=.git/no-hooks', 'commit', '--no-verify', '-m', `synthetic: generated history ${day.date} #${i + 1}`], target, {
          GIT_AUTHOR_NAME: name, GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_NAME: name, GIT_COMMITTER_EMAIL: email,
          GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date
        });
      }
      console.log(`Created ${day.count} commits for ${day.date}`);
    }
    const actual = Number(git(['rev-list', '--count', 'HEAD'], target));
    if (actual !== total) throw new Error(`Commit verification failed: expected ${total}, got ${actual}`);
    console.log(`Verified ${actual} commits. Repository: ${target}\nNothing was pushed to GitHub.`);
  } catch (err) {
    console.error(`Generation stopped. Partial files, if any, are preserved at ${target}. Choose a new output directory for another attempt.`);
    throw err;
  }
}
try { main(); } catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
}
