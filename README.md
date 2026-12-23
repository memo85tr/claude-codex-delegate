# codex-delegate

A small Claude Code plugin that nudges Claude to hand routine chores (long READMEs, lists, notes) to [Codex CLI](https://github.com/openai/codex) instead of burning its own quota, and counts how often it really does.

*Türkçe: Claude Code'un uzun doküman/liste gibi angaryaları kendi yazmak yerine Codex CLI'a devretmesini hatırlatan küçük eklenti; `codex exec` çağrılarını sayar.*

## What it does
- **Reminder:** after Claude writes a `.md`, `.txt` or `.csv` file of 600+ characters, a hidden note tells it to delegate such work to `codex exec`. Files like `CLAUDE.md`, `MEMORY.md` and anything under `.claude/` or `memory/` are skipped.
- **Counter:** every Bash call containing `codex exec` is counted (kept across sessions) and shown in the status line as `codex: N`.
- **`/codex-stats`:** prints the Codex call count and the number of reminders given.

It only reminds, never blocks. Claude still makes the call.

## Install
```
/plugin marketplace add memo85tr/claude-codex-delegate
/plugin install codex-delegate@codex-delegate
```
Needs Codex CLI installed and signed in (`npm i -g @openai/codex`). Tune the thresholds at the top of `hooks/register.ts`.

## License
MIT
