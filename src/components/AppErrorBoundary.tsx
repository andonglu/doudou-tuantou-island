import { Component, type ErrorInfo, type ReactNode } from 'react'
import { reportStatus } from '../game/diagnostics'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

/** 任何渲染出错都给出中文提示，别让小朋友对着白屏发呆。 */
export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('游戏启动出错', error, info)
    reportStatus('ERR ' + (error && error.message ? error.message : String(error)))
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: 24,
          background: '#bfe7f6',
          color: '#6b4423',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center'
        }}
      >
        <div style={{ fontSize: 44 }}>🩹</div>
        <b style={{ fontSize: 20 }}>游戏没能启动</b>
        <span style={{ fontSize: 15, maxWidth: 520, lineHeight: 1.7 }}>
          这个浏览器可能太旧了。出错信息：{error.message}
        </span>
        <button
          onClick={() => location.reload()}
          style={{
            marginTop: 8,
            padding: '10px 22px',
            borderRadius: 999,
            border: '3px solid #f0b03a',
            background: '#ffc94d',
            color: '#7a4a12',
            fontWeight: 700,
            fontSize: 16
          }}
        >
          重新加载
        </button>
        <span style={{ fontSize: 13, opacity: 0.7 }}>建议换用 Chrome 或 Safari 打开</span>
      </div>
    )
  }
}
