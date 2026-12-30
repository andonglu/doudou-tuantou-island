import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Dog from './Dog'
import Girl from './Girl'

const html = (type: any, props: any = {}) => renderToStaticMarkup(createElement(type, props))

describe('团团造型契约', () => {
  it('使用用户确认的团团设计稿', () => {
    const mark = html(Dog)
    expect(mark).toContain('data-part="approved-tuantuan"')
    expect(mark).toContain('<image')
    expect(mark).toContain('tuantuan')
  })

  it('保留换装、走路与转身钩子', () => {
    expect(html(Dog, { outfit: 'scarf' })).toContain('data-part="outfit-scarf"')
    expect(html(Dog, { outfit: 'bow' })).toContain('data-part="outfit-bow"')
    expect(html(Dog, { outfit: 'bee' })).toContain('data-part="outfit-bee"')
    expect(html(Dog, { outfit: 'flower' })).toContain('data-part="outfit-flower"')
    expect(html(Dog, { outfit: 'cape' })).toContain('data-part="outfit-cape"')
    expect(html(Dog, { outfit: 'none' })).not.toContain('data-part="outfit-')
    expect(html(Dog, { walking: true })).toContain('walking')
    expect(html(Dog, { flip: true })).toContain('scale:-1 1')
  })
})

describe('豆豆造型契约', () => {
  it('使用用户确认的豆豆设计稿', () => {
    const mark = html(Girl)
    expect(mark).toContain('data-part="approved-doudou"')
    expect(mark).toContain('<image')
    expect(mark).toContain('doudou')
  })

  it('保留走路与转身钩子', () => {
    expect(html(Girl, { walking: true })).toContain('walking')
    expect(html(Girl, { flip: true })).toContain('scale:-1 1')
  })
})

describe('动作帧', () => {
  it('豆豆待机和走路帧都在，扔飞盘用扔飞盘帧', () => {
    const idle = html(Girl)
    expect(idle).toContain('doudou-idle')
    expect(idle).toContain('doudou-walk-a')
    expect(idle).toContain('doudou-walk-b')
    expect(idle).toContain('data-pose="idle"')
    expect(html(Girl, { walking: true })).toContain('data-pose="walk"')
    const thrown = html(Girl, { pose: 'throw' })
    expect(thrown).toContain('doudou-throw')
    expect(thrown).toContain('data-pose="throw"')
    expect(html(Girl, { pose: 'hop' })).toContain('doudou-hop')
  })

  it('团团待机、跳起、吃饭、被摸头，并保留换装', () => {
    const idle = html(Dog)
    expect(idle).toContain('tuantuan-idle')
    expect(idle).toContain('tuantuan-walk-a')
    expect(idle).toContain('tuantuan-walk-b')
    expect(html(Dog, { pose: 'jump', outfit: 'scarf' })).toContain('tuantuan-jump')
    expect(html(Dog, { pose: 'jump', outfit: 'scarf' })).toContain('data-part="outfit-scarf"')
    expect(html(Dog, { pose: 'eat', outfit: 'bow' })).toContain('tuantuan-eat')
    expect(html(Dog, { pose: 'eat', outfit: 'bow' })).toContain('data-part="outfit-bow"')
    expect(html(Dog, { pose: 'pat', outfit: 'cape' })).toContain('tuantuan-pat')
    expect(html(Dog, { pose: 'pat', outfit: 'cape' })).toContain('data-part="outfit-cape"')
  })
})
