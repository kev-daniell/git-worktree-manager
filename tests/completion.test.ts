import { describe, beforeAll, afterAll, it, expect } from 'bun:test';
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const RUN_PATH = path.join(__dirname, '..', 'bin', 'run.ts');

describe('Tab completion', () => {
  let home: string;
  let stateFile: string;

  beforeAll(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'wtmg-completion-'));
    stateFile = path.join(home, '.config', 'wtmg', 'state.json');
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify([
      { name: 'feature-a', path: home },
      { name: 'fix/b', path: home },
      { name: 'missing', path: path.join(home, 'missing') },
    ]));
  });

  afterAll(() => {
    fs.rmSync(home, { recursive: true, force: true });
  });

  function complete(...words: string[]): string[] {
    const { stdout } = spawnSync(process.execPath, [RUN_PATH, '--get-yargs-completions', 'wtmg', ...words], {
      env: { ...process.env, HOME: home, SHELL: '/bin/bash', ZSH_NAME: '' },
      encoding: 'utf-8',
    });
    return stdout.split('\n').filter(Boolean);
  }

  for (const command of ['delete', 'd', 'rm', 'copy', 'cp']) {
    it(`completes existing worktree names for '${command}'`, () => {
      expect(complete(command, '')).toEqual(['feature-a', 'fix/b']);
    });
  }

  it('completes names after an option', () => {
    expect(complete('delete', '-w', 'fea')).toContain('feature-a');
  });

  it('does not suggest a second name', () => {
    expect(complete('delete', 'feature-a', '')).not.toContain('fix/b');
  });

  it('completes options instead of names after a dash', () => {
    const completions = complete('delete', '--');
    expect(completions).toContain('--workspace');
    expect(completions).not.toContain('feature-a');
  });

  it('does not suggest existing names for a new worktree', () => {
    expect(complete('new', '')).not.toContain('feature-a');
  });

  it('still completes commands', () => {
    expect(complete('')).toContain('delete');
  });

  it('does not modify state', () => {
    const before = fs.readFileSync(stateFile, 'utf-8');
    complete('delete', '');
    expect(fs.readFileSync(stateFile, 'utf-8')).toBe(before);
  });
});
