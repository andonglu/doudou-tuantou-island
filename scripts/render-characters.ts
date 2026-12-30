import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { writeFileSync, mkdirSync } from 'node:fs'
import Dog from '../src/components/Dog'
import Girl from '../src/components/Girl'

const sheet = renderToStaticMarkup(createElement('div', null, createElement(Dog), createElement(Girl)))
const dogSvg = sheet.match(/<svg[\s\S]*?<\/svg>/)![0]
const girlSvg = sheet.slice(sheet.lastIndexOf('<svg'))

const page = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>豆豆与团团 · 确认设计稿对照表</title>
<style>
  body { margin: 0; background: #f6f1ea; font-family: system-ui, sans-serif; color: #4a3b30; }
  h1 { font-size: 20px; margin: 24px 0 8px 32px; }
  h2 { font-size: 15px; margin: 24px 0 8px 32px; color: #8a6a4f; }
  .row { display: flex; gap: 32px; align-items: flex-end; padding: 12px 32px; }
  .slot { display: inline-block; }
  .slot svg { display: block; }
  .big { width: 300px; }
  .dog-small { width: 108px; }
  .girl-small { width: 94px; }
  .dog-height { width: 115px; height: 108px; }
  .girl-height { width: 74px; height: 94px; }
  .cap { font-size: 12px; color: #8a6a4f; text-align: center; margin-top: 6px; }
</style>
</head>
<body>
<h1>团团 / 豆豆 确认设计稿 · 尺寸对照（浅色纯背景）</h1>
<h2>大图</h2>
<div class="row">
  <div><div class="slot big">__DOG__</div><div class="cap">团团</div></div>
  <div><div class="slot big">__GIRL__</div><div class="cap">豆豆</div></div>
</div>
<h2>游戏实际尺寸（团团 108px 宽 / 豆豆 94px 宽）</h2>
<div class="row">
  <div><div class="slot dog-small">__DOG__</div><div class="cap">团团 108px 宽</div></div>
  <div><div class="slot girl-small">__GIRL__</div><div class="cap">豆豆 94px 宽</div></div>
</div>
<h2>按高度计（108px / 94px 高）</h2>
<div class="row">
  <div><div class="slot dog-height">__DOG__</div><div class="cap">团团 108px 高</div></div>
  <div><div class="slot girl-height">__GIRL__</div><div class="cap">豆豆 94px 高</div></div>
</div>
</body>
</html>
`

const html = page.replace(/__DOG__/g, dogSvg).replace(/__GIRL__/g, girlSvg)
mkdirSync('design', { recursive: true })
writeFileSync('design/character-sheet.html', html)
console.log('dog bytes', dogSvg.length, 'girl bytes', girlSvg.length)
console.log('ids', [...new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]))].join(','))
