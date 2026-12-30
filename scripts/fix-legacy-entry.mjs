// 平板 / 手机上有些浏览器不认 type="module"，这里把入口改成带 defer 的传统脚本。
// defer 不能省：传统脚本默认立即执行，那时 body 里的 #root 还不存在，React 会报 #299。
// 同时守住一个前提：传统脚本里不能残留顶层 import / export，否则整包语法错误。
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

const htmlFile = 'dist/index.html'
const html = readFileSync(htmlFile, 'utf8')
const fixed = html
  .replace(/<script type="module" crossorigin /g, '<script defer ')
  .replace(/<script type="module" /g, '<script defer ')
if (fixed !== html) {
  writeFileSync(htmlFile, fixed)
  console.log('legacy entry: module script -> deferred classic script')
} else {
  console.log('legacy entry: already classic')
}

const assetsDir = 'dist/assets'
const entry = readdirSync(assetsDir).find((name) => /^app-.*\.js$/.test(name))
if (!entry) {
  console.warn('legacy entry: 没找到 app-*.js，跳过检查')
} else {
  const code = readFileSync(`${assetsDir}/${entry}`, 'utf8')
  const topImport = /(^|\n)\s*import\s+[\s{"']/.test(code)
  const topExport = /(^|\n)\s*export\s/.test(code)
  if (topImport || topExport) {
    console.error('legacy entry: 打包结果里有顶层 import/export，不能当传统脚本加载，请改回 type="module"')
    process.exit(1)
  }
  console.log('legacy entry: 顶层无 import/export，可安全用传统脚本加载')
}
