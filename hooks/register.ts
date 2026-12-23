import type { Register } from 'claude-code'

// Doc-like files that are usually chores for Codex.
const DOC = /\.(md|txt|csv)$/i
// Files Claude should keep writing itself (memory, config, rules).
const KEEP = /(\/|\\)(\.claude|memory|node_modules)(\/|\\)|CLAUDE\.md$|MEMORY\.md$/i
const MIN_CHARS = 600
const BASH_CODEX = /\bcodex\s+exec\b/

const REMINDER =
  'codex-delegate: a long doc/list/README is a chore. Hand it to Codex instead: ' +
  '`codex exec -C "<project dir>" -s workspace-write --skip-git-repo-check "<clear task + files not to touch>"`, ' +
  'then review the diff. Do not delegate design logic, secrets/security files, hardware writes or irreversible work. ' +
  'If you wrote this yourself for a good reason, carry on.'

async function bump($: any, key: string) {
  const n = Number((await $.store.get(key)) ?? 0) + 1
  await $.store.set(key, n)
  return n
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'codex-stats',
      description: 'Show how often Codex was used vs. doc files written by Claude',
    })
    return next(e)
  })

  on('command.run', { command: 'codex-stats' }, async $ => {
    const used = Number((await $.store.get('codex.exec')) ?? 0)
    const docs = Number((await $.store.get('codex.docWrites')) ?? 0)
    return { text: `codex exec calls: ${used}\nlong docs written by Claude (reminded): ${docs}` }
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny === undefined && BASH_CODEX.test(e.command)) {
      const n = await bump($, 'codex.exec')
      $.ui.status(`codex: ${n}`)
    }
    return ran
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: 'Write' }, async ($, e, next) => {
    const ran = await next(e)
    const text = typeof e.content === 'string' ? e.content : ''
    if (ran.deny === undefined && DOC.test(e.file_path) && !KEEP.test(e.file_path) && text.length >= MIN_CHARS) {
      await bump($, 'codex.docWrites')
      return { ...ran, context: [...(ran.context ?? []), REMINDER] }
    }
    return ran
  }).catch(($, e, next) => next(e))
}
