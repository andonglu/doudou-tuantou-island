import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import AppErrorBoundary from './components/AppErrorBoundary'
import { describeDevice, describeServiceWorker, reportStatus } from './game/diagnostics'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>
)

// 界面渲染好了就把启动画面收掉
window.setTimeout(() => {
  const splash = document.getElementById('boot-splash')
  if (splash && splash.parentNode) splash.parentNode.removeChild(splash)
}, 350)

// 把设备信息回报给本机的试玩服务，平板打不开时在电脑上看服务窗口的 [ping] 日志
window.setTimeout(() => {
  const root = document.getElementById('root')
  reportStatus((root && root.childElementCount > 0 ? 'OK ' : 'EMPTY ') + describeDevice())
  void describeServiceWorker().then((sw) => reportStatus(sw + ' ' + describeDevice()))
}, 2500)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  })
}
