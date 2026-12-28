import { CommandModule } from 'yargs';

export const command = 'completion';
export const describe = 'Print the shell completion script for bash or zsh.';

/**
 * Same as the yargs zsh script, except that an ambiguous match only ever inserts the shared prefix.
 * By default zsh inserts the first full match when Tab is pressed again (AUTO_MENU).
 */
const ZSH_SCRIPT = `#compdef wtmg
_wtmg_completions()
{
  local reply
  local si=$IFS
  IFS=$'\\n' reply=($(wtmg --get-yargs-completions "\${words[@]}"))
  IFS=$si
  if [[ \${#reply} -gt 0 ]]; then
    _describe 'values' reply
    if (( compstate[nmatches] > 1 )); then
      compstate[insert]=unambiguous
      compstate[list]='list force'
    fi
  else
    _default
  fi
}
if [[ "\${zsh_eval_context[-1]}" == "loadautofunc" ]]; then
  _wtmg_completions "$@"
else
  compdef _wtmg_completions wtmg
fi`;

let showYargsScript: () => void = () => {};

export const builder: CommandModule['builder'] = (instance) => {
  showYargsScript = () => instance.showCompletionScript();
  return instance;
};

export const handler: CommandModule['handler'] = () => {
  if (process.env.SHELL?.includes('zsh') || process.env.ZSH_NAME) {
    console.log(ZSH_SCRIPT);
  } else {
    showYargsScript();
  }
};
