import { describe, expect, it, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseClaudeUsage } from '../../src/platforms/claude';
import { parseChatgptUsage } from '../../src/platforms/chatgpt';

const fixturesDir = resolve(dirname(fileURLToPath(import.meta.url)), '../fixtures');
const load = (name: string) => readFileSync(resolve(fixturesDir, name), 'utf8');

describe('Claude parser (fixture DOM)', () => {
  beforeEach(() => {
    document.body.innerHTML = load('claude.sidebar.html');
  });

  it('extracts preset metrics with parsed values', () => {
    const snap = parseClaudeUsage(document.body);
    const ids = snap.subscriptionMetrics.map((m) => m.id);
    expect(ids).toContain('session');
    expect(ids).toContain('weekly_all');
    const session = snap.subscriptionMetrics.find((m) => m.id === 'session');
    expect(session?.valueKind).toBe('remaining_percentage');
    expect(session?.remainingPercentage).toBe(62);
    const opus = snap.subscriptionMetrics.find((m) => m.id === 'weekly_opus');
    expect(opus?.remainingCount).toBe(8);
  });

  it('never reads chat/long text — only short label+value fragments', () => {
    document.body.innerHTML += '<div>Session: a very long private chat message that should never be parsed as quota because it is far too long to be a label</div>';
    const snap = parseClaudeUsage(document.body);
    // Still only the short "Session · 62%" row wins.
    expect(snap.subscriptionMetrics.find((m) => m.id === 'session')?.remainingPercentage).toBe(62);
  });

  it('fails soft (empty metrics) when nothing matches', () => {
    document.body.innerHTML = '<div>unrelated page</div>';
    expect(parseClaudeUsage(document.body).subscriptionMetrics).toHaveLength(0);
  });
});

describe('ChatGPT parser (fixture DOM)', () => {
  beforeEach(() => {
    document.body.innerHTML = load('chatgpt.sidebar.html');
  });

  it('extracts messages/image/research metrics', () => {
    const snap = parseChatgptUsage(document.body);
    const messages = snap.subscriptionMetrics.find((m) => m.id === 'messages');
    expect(messages?.remainingPercentage).toBe(18);
    const image = snap.subscriptionMetrics.find((m) => m.id === 'gpt_image');
    expect(image?.valueKind).toBe('used_count');
    expect(image?.usedCount).toBe(8);
    const research = snap.subscriptionMetrics.find((m) => m.id === 'deep_research');
    expect(research?.remainingCount).toBe(3);
  });
});
