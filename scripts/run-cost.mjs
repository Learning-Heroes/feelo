#!/usr/bin/env node
// Reads the cost of a factory run from a Claude Code session transcript (decisions/0012).
// Order of magnitude only, no prices: tokens, tool calls and time per subagent, as the
// harness reports them when each subagent finishes.
// Usage: node scripts/run-cost.mjs <session.jsonl>
//   Transcripts live in ~/.claude/projects/<project>/<session>.jsonl
import { readFileSync } from 'node:fs'

const out = (line) => process.stdout.write(`${line}\n`)
const err = (line) => process.stderr.write(`${line}\n`)

const file = process.argv[2]
if (!file) {
  err('usage: node scripts/run-cost.mjs <session.jsonl>')
  process.exit(2)
}

const text = readFileSync(file, 'utf8')
const seen = new Set()
const rows = []
const re =
  /<task-id>([^<]+)<\/task-id>[\s\S]*?<summary>Agent "([^"]+)" (finished|failed|was stopped)[\s\S]*?<usage><subagent_tokens>(\d+)<\/subagent_tokens><tool_uses>(\d+)<\/tool_uses><duration_ms>(\d+)<\/duration_ms><\/usage>/g

// Notifications sit inside JSON strings: undo the escaping, then match.
const flat = text.replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\//g, '/')
for (const m of flat.matchAll(re)) {
  if (seen.has(m[1])) continue
  seen.add(m[1])
  rows.push({ name: m[2], status: m[3], tokens: Number(m[4]), tools: Number(m[5]), ms: Number(m[6]) })
}

if (rows.length === 0) {
  out('no finished subagents found in this transcript')
  process.exit(0)
}

const pad = (s, n) => String(s).padEnd(n)
const num = (n) => n.toLocaleString('en-US')
out(`${pad('subagent', 40)}${pad('tokens', 10)}${pad('tool calls', 12)}seconds`)
for (const r of rows) {
  out(`${pad(r.name.slice(0, 38), 40)}${pad(num(r.tokens), 10)}${pad(r.tools, 12)}${Math.round(r.ms / 1000)}`)
}
const total = rows.reduce((a, r) => ({ tokens: a.tokens + r.tokens, tools: a.tools + r.tools, ms: a.ms + r.ms }), {
  tokens: 0,
  tools: 0,
  ms: 0,
})
out(`${pad('TOTAL (' + rows.length + ' subagents)', 40)}${pad(num(total.tokens), 10)}${pad(total.tools, 12)}${Math.round(total.ms / 1000)}`)
out('Subagent tokens only: the main conversation (orchestrator) is not included; /usage shows it with its estimated cost.')
