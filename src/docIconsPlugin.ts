/**
 * Vite plugin that inlines the icons referenced by `[[icon:name]]` tokens in the documentation.
 *
 * The viewer interface draws its icons from Material Symbols (`@material-symbols/svg-400`, outlined), so the
 * documentation takes them from the same package at the same pinned version, and a token names the icon by its
 * Material Symbols name (e.g. `[[icon:query_stats]]`), the key the interface uses in its `icons.ts` registry. Only
 * the icons a document references are read; the full set is several thousand files. A token naming an icon the
 * package does not contain fails the build.
 */

import type { Plugin } from 'vite'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { collectMdFiles } from './searchIndexPlugin'

const VIRTUAL_ID = 'virtual:doc-icons'
const RESOLVED_ID = '\0' + VIRTUAL_ID
const ICON_TOKEN = /\[\[icon:([^\]]+)\]\]/g

/** Directory holding the outlined Material Symbols SVGs. */
function outlinedDir(): string {
    const require = createRequire(import.meta.url)
    return join(dirname(require.resolve('@material-symbols/svg-400/package.json')), 'outlined')
}

/** Collect every icon name referenced in the documents, with the first file that references each. */
function collectIconNames(docsDir: string): Map<string, string> {
    const names = new Map<string, string>()
    for (const file of collectMdFiles(docsDir)) {
        for (const match of readFileSync(file, 'utf-8').matchAll(ICON_TOKEN)) {
            if (!names.has(match[1])) {
                names.set(match[1], file)
            }
        }
    }
    return names
}

export function docIconsPlugin(): Plugin {
    let docsDir = ''
    return {
        name: 'doc-icons',
        configResolved(config) {
            docsDir = join(config.root, 'src', 'docs')
        },
        resolveId(id) {
            return id === VIRTUAL_ID ? RESOLVED_ID : undefined
        },
        load(id) {
            if (id !== RESOLVED_ID) {
                return
            }
            const dir = outlinedDir()
            const icons: Record<string, string> = {}
            const missing: string[] = []
            for (const [name, file] of collectIconNames(docsDir)) {
                const svgPath = join(dir, `${name}.svg`)
                if (!existsSync(svgPath)) {
                    missing.push(`${name} (${file})`)
                    continue
                }
                icons[name] = readFileSync(svgPath, 'utf-8')
            }
            if (missing.length) {
                this.error(
                    `Unknown Material Symbols icon(s) in [[icon:...]] tokens: ${missing.join(', ')}. `
                    + 'Use the Material Symbols name the interface registers in src/app/icons.ts.'
                )
            }
            return `export default ${JSON.stringify(icons)}`
        },
        handleHotUpdate({ file, server }) {
            if (file.startsWith(docsDir) && file.endsWith('.md')) {
                const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
                if (mod) {
                    server.moduleGraph.invalidateModule(mod)
                }
            }
        },
    }
}
