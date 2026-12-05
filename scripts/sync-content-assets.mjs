// Copies images/files that live next to each index.md in content/
// into public/content/ so they can be served. Runs automatically
// before `npm run dev` and `npm run build` (see package.json).
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.join(process.cwd(), 'content')
const DEST = path.join(process.cwd(), 'public', 'content')
const SKIP = new Set(['.md', '.mdx'])

fs.rmSync(DEST, { recursive: true, force: true })

let copied = 0
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name.startsWith('_')) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (!SKIP.has(path.extname(entry.name).toLowerCase())) {
      const out = path.join(DEST, path.relative(SRC, full))
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.copyFileSync(full, out)
      copied++
    }
  }
}

if (fs.existsSync(SRC)) walk(SRC)
console.log(`[content] synced ${copied} asset file(s) to public/content`)
