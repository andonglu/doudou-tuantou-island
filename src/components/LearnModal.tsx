import { useRef, useState } from 'react'
import { useScrollNextVisible } from '../hooks/useScrollNextVisible'
import Modal from './Modal'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { HANZI } from '../game/hanzi'
import { HANZI_KINDS, hanziQuestion, knownHanziCount, letterQuestion, pinyinQuestion, type LearnQuestion } from '../game/learn'
import { speakText, type SpeakResult } from '../game/speak'
import { INTERACTIVE } from '../game/cast'
import { speakCast } from '../game/castVoice'
import type { SkillId } from '../game/types'
import HanziPicture from './HanziPicture'
import GameSceneBanner from './GameSceneBanner'
import hanziSceneArt from '../assets/hanzi/doudou-tuantuan-hanzi-scene.jpg'
import pinyinSceneArt from '../assets/pinyin/doudou-tuantuan-pinyin-scene.jpg'
import letterSceneArt from '../assets/letter/doudou-tuantuan-letter-scene.jpg'

const LEARN_SCENES: Record<string, { src: string; caption: string }> = {
  hanzi: { src: hanziSceneArt, caption: '海边书房 · 一起认字' },
  pinyin: { src: pinyinSceneArt, caption: '小岛教室 · 一起学拼音' },
  letter: { src: letterSceneArt, caption: '沙滩小课堂 · 一起认字母' }
}

type Mode = 'hanzi' | 'pinyin' | 'letter'

const META: Record<Mode, { title: string; icon: string; skill: SkillId }> = {
  hanzi: { title: '识字岛', icon: '📖', skill: 'hanzi' },
  pinyin: { title: '拼音岛', icon: '🔤', skill: 'pinyin' },
  letter: { title: '英语岛', icon: '🅰️', skill: 'letter' }
}

function nextQuestion(mode: Mode, hanziTurn = 0): LearnQuestion {
  if (mode === 'hanzi') return hanziQuestion(Math.random, HANZI, HANZI_KINDS[hanziTurn % HANZI_KINDS.length])
  if (mode === 'pinyin') return pinyinQuestion()
  return letterQuestion()
}

export default function LearnModal({ mode }: { mode: Mode }) {
  const meta = META[mode]
  const learn = useSave((s) => s.learn)
  const recordAnswer = useSave((s) => s.recordAnswer)
  const markHanzi = useSave((s) => s.markHanzi)
  const markPinyin = useSave((s) => s.markPinyin)
  const markLetter = useSave((s) => s.markLetter)
  const showToast = useUi((s) => s.showToast)
  const hanziTurn = useRef(0)
  const [round, setRound] = useState(() => nextQuestion(mode, 0))
  const [wrong, setWrong] = useState<string[]>([])
  const [status, setStatus] = useState<'idle' | 'correct' | 'revealed'>('idle')

  const speakLocked = Boolean(round.speakLocked) && status === 'idle'
  useScrollNextVisible(status !== 'idle', round.answer)

  /**
   * 朗读并把失败原因告诉小朋友，避免出现「点了没反应」。
   * interrupted 是被别的声音打断了，不是设备读不出声音，这时不要报错。
   */
  const readAloud = async (question: LearnQuestion, explain: boolean): Promise<SpeakResult> => {
    const result = await speakText(question.speak, question.lang)
    if (!explain) return result
    if (result === 'muted') showToast('声音被关掉啦，点右上角的喇叭打开就能听到读音')
    else if (result === 'none') showToast('这台设备暂时读不出声音，换个设备试试～')
    return result
  }

  const pick = (choice: string) => {
    if (status !== 'idle' || wrong.includes(choice)) return
    if (choice === round.answer) {
      recordAnswer(meta.skill, wrong.length === 0)
      if (mode === 'hanzi') markHanzi(round.key)
      if (mode === 'pinyin') markPinyin()
      if (mode === 'letter') markLetter()
      setStatus('correct')
      sfx.correct()
      void (async () => {
        const result = await readAloud(round, false)
        if (result === 'interrupted') return
        await speakCast('doudou', INTERACTIVE.learnCorrect)
      })()
    } else {
      const next = [...wrong, choice]
      setWrong(next)
      sfx.wrong()
      if (next.length >= 2) {
        setStatus('revealed')
        recordAnswer(meta.skill, false)
        void (async () => {
          const result = await readAloud(round, false)
          if (result === 'interrupted') return
          await speakCast('doudou', INTERACTIVE.learnWrong)
        })()
      }
    }
  }

  const progress =
    mode === 'hanzi'
      ? `认识了 ${knownHanziCount(learn?.hanzi ?? {})} / ${HANZI.length} 个字`
      : mode === 'pinyin'
        ? `拼音练了 ${learn?.pinyin ?? 0} 次`
        : `字母认对了 ${learn?.letters ?? 0} 次`

  return (
    <Modal title={meta.title} icon={meta.icon}>
      <GameSceneBanner src={LEARN_SCENES[mode].src} caption={LEARN_SCENES[mode].caption} />
      <p className="tip-line">{progress}。这个进度记在当前小朋友的存档里。</p>
      <p className="topic-prompt">{round.prompt}</p>
      {round.picture && <HanziPicture char={round.picture} />}
      {round.big && <div className={`learn-big ${round.picture ? 'with-pic' : ''}`}>{round.big}</div>}
      {round.detail && <p className="learn-detail">{round.detail}</p>}
      <button
        className="btn btn-small btn-ghost learn-speak"
        onClick={() => {
          sfx.click()
          if (speakLocked) {
            showToast('先选一个答案，就能听到读音啦～')
            return
          }
          void readAloud(round, true)
        }}
      >
        🔊 读一读
      </button>
      <div className={`choices ${round.pictureChoices ? 'pic-choices' : ''}`}>
        {round.choices.map((choice) => {
          const isWrong = wrong.includes(choice)
          const show = status !== 'idle' && choice === round.answer
          return (
            <button
              key={choice}
              className={`choice-btn ${round.pictureChoices ? 'pic-choice' : ''} ${isWrong ? 'wrong' : ''} ${show ? 'correct' : ''}`}
              aria-label={round.pictureChoices ? `第 ${round.choices.indexOf(choice) + 1} 幅图` : undefined}
              onClick={() => pick(choice)}
              disabled={status !== 'idle' || isWrong}
            >
              {round.pictureChoices ? <HanziPicture char={choice} /> : choice}
            </button>
          )
        })}
      </div>
      {status !== 'idle' && (
        <div className="result-area">
          <div className="correct-banner">
            {status === 'correct' ? '答对啦！' : `答案是 ${round.answer}`}
          </div>
          <button
            className="btn btn-green btn-next"
            onClick={() => {
              sfx.click()
              hanziTurn.current += 1
              const next = nextQuestion(mode, hanziTurn.current)
              setRound(next)
              setWrong([])
              setStatus('idle')
              // 换题后自动读一遍，孩子不用每次都点「读一读」
              if (!next.speakLocked) void readAloud(next, false)
            }}
          >
            下一题
          </button>
        </div>
      )}
    </Modal>
  )
}
