export type SpeakLang = 'zh-CN' | 'en-US'

/**
 * 语音文件名 = 文本 UTF-8 字节的十六进制 + 语言标记。
 * scripts/voice-items.mjs 用同一套规则生成文件名，两边必须保持一致。
 */
function shortTextHash(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

/** 短字词沿用原 hex 文件名；长讲解改用哈希短文件名，避免超过文件系统 255 字节文件名上限。 */
export function voiceFileName(text: string, lang: SpeakLang): string {
  if (text.length > 30) {
    return `n${shortTextHash(text)}${text.length.toString(36)}-${lang}.mp3`
  }
  const bytes = new TextEncoder().encode(text)
  let hex = ''
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0')
  return `${hex}-${lang}.mp3`
}

/** 语音包在 public/audio 下，打包后随站点一起发布。 */
export function voiceUrl(text: string, lang: SpeakLang): string {
  const base = import.meta.env.BASE_URL || '/'
  const prefix = base.endsWith('/') ? base : `${base}/`
  return `${prefix}audio/${voiceFileName(text, lang)}`
}
