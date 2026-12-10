import fs from 'fs'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

function withExtension(file) {
  for (const candidate of [file, `${file}.js`, `${file}.mjs`, path.join(file, 'index.js')]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
  }
  return null
}

export async function resolve(specifier, context, nextResolve) {
  let file = null
  if (specifier.startsWith('@/')) {
    file = withExtension(path.join(root, specifier.slice(2)))
  } else if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith('file:')) {
    file = withExtension(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier))
  }
  if (file) return nextResolve(pathToFileURL(file).href, context)
  return nextResolve(specifier, context)
}
