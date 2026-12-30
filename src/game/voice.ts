export type SpeakLang = 'zh-CN' | 'en-US'

/**
 * 语音文件名 = 文本 UTF-8 字节的十六进制 + 语言标记。
 * scripts/voice-items.mjs 用同一套规则生成文件名，两边必须保持一致。
 */
export function voiceFileName(text: string, lang: SpeakLang): string {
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
