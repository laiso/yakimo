import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Script } from 'node:vm'

// Compile for syntax only. Never import a draft or run the compiled script.
export function check(path, source) {
  if (!path.endsWith('.js')) throw Error('Expected a .js draft')
  const name = basename(path, '.js')
  if (!/^baked-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) throw Error('Unexpected draft name')
  const header = /^\s*export const meta\s*=\s*\{([^{}]*)(?=[{}])/.exec(source)
  if (!header || !new RegExp(`\\bname\\s*:\\s*['"]${name}['"]`).test(header[1]) ||
      !/\bdescription\s*:\s*['"][^'"]/.test(header[1])) throw Error('Check literal metadata and filename')
  new Script('(async function(){\n' + source.replace(/^\s*export /, '') + '\n})', { filename: path })
  if (!/\bagent\s*\(/.test(source)) throw Error('No agent call')
  if (/\b(?:require|eval|Function|import)\s*\(|\b(?:process|globalThis|Math\.random|Date\.now)\s*[.(\[]/.test(source))
    throw Error('Review unsupported or dynamic code')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw Error('Provide a baked JS draft')
  for (const path of process.argv.slice(2)) {
    check(path, readFileSync(path, 'utf8'))
    console.log(path, 'passed syntax and conventions only. Review before running.')
  }
}
