import { aliases as deleteAliases } from './commands/delete';
import { aliases as copyAliases } from './commands/switch';
import { getWorktreeNames } from './state';

/** Commands whose first positional is the name of an existing worktree. */
const WORKTREE_NAME_COMMANDS = ['delete', ...deleteAliases, 'copy', ...copyAliases];

/**
 * Returns whether the word being completed is an existing worktree's name.
 *
 * Takes the raw words (`['wtmg', 'delete', '-w', 'my-fe']`) rather than parsed argv, because yargs
 * has not loaded the command's options at this point and would read `my-fe` as the value of `-w`.
 */
export function isCompletingWorktreeName(words: string[]): boolean {
  const current = words[words.length - 1] ?? '';
  const [command, ...positionals] = words.slice(1, -1).filter(word => !word.startsWith('-'));

  return WORKTREE_NAME_COMMANDS.includes(command) && positionals.length === 0 && !current.startsWith('-');
}

/** Completes worktree names where they apply, and defers to yargs for commands and options. */
export function complete(
  _current: string,
  _argv: unknown,
  defaultCompletion: () => void,
  done: (completions: string[]) => void
): void {
  const words = process.argv.slice(process.argv.indexOf('--get-yargs-completions') + 1);

  if (isCompletingWorktreeName(words)) {
    done(getWorktreeNames());
  } else {
    defaultCompletion();
  }
}
