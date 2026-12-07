import { useCallback, useEffect, useRef, useState } from 'react'
import scribbleSoundUrl from '../../Audio/freesound_community-scribble-6144.mp3'

const WEEKLY_NOTE = {
  kicker: 'WEEKLY NOTE · WEEK 01',
  title: 'Small habits. Better finances.',
  metaLeft: 'WEEK 01 · SPENDING AWARENESS',
  metaRight: '1 MIN READ',
  body: 'A little awareness of where your money goes makes budgeting feel steadier over time. When you notice everyday patterns early, it gets easier to balance essentials, savings, and flexibility without relying on strict rules.',
  focusLabel: 'This week’s focus',
  focusAction: 'Review your transactions and identify one spending pattern you want to understand better.',
  footer: 'RupeeFlow · Your money, made clearer.',
}

export default function WeeklyNotePreview({ enabled = true }) {
  const [isOpen, setIsOpen] = useState(false)
  const [typedText, setTypedText] = useState('')

  
  const audioContextRef = useRef(null)
  const audioBufferRef = useRef(null)
  const sourceRef = useRef(null)
  const gainRef = useRef(null)
  const typingTimerRef = useRef(null)
  const isOpenRef = useRef(false)
  const isTypingRef = useRef(false)

  const stopLoop = useCallback(() => {
    const source = sourceRef.current
    const gain = gainRef.current
    const context = audioContextRef.current
    if (!source || !gain || !context) return

    const now = context.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(0, now + 0.05)
    source.stop(now + 0.06)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
    }
    sourceRef.current = null
    gainRef.current = null
  }, [])

  const cancelTyping = useCallback(() => {
    window.clearTimeout(typingTimerRef.current)
    typingTimerRef.current = null
    isTypingRef.current = false
    stopLoop()
  }, [stopLoop])

  const startLoop = useCallback(() => {
    const context = audioContextRef.current
    const buffer = audioBufferRef.current
    if (!context || !buffer || sourceRef.current || !isOpenRef.current || !isTypingRef.current) return

    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer = buffer
    source.loop = true
    gain.gain.setValueAtTime(0, context.currentTime)
    gain.gain.linearRampToValueAtTime(0.16, context.currentTime + 0.08)
    source.connect(gain).connect(context.destination)
    source.start()
    sourceRef.current = source
    gainRef.current = gain
  }, [])

  const startTyping = useCallback(() => {
    function step(index = 0) {
      if (!isOpenRef.current || !isTypingRef.current) return
      if (index >= WEEKLY_NOTE.body.length) {
        isTypingRef.current = false
        typingTimerRef.current = null
        setTypedText(WEEKLY_NOTE.body)
        stopLoop()
        return
      }

      setTypedText(WEEKLY_NOTE.body.slice(0, index + 1))
      typingTimerRef.current = window.setTimeout(() => step(index + 1), 22 + Math.random() * 25)
    }

    typingTimerRef.current = window.setTimeout(() => step(0), 350)
  }, [stopLoop])

  const loadAndPlaySound = useCallback(async (context) => {
    try {
      if (!audioBufferRef.current) {
        const response = await fetch(scribbleSoundUrl)
        if (!response.ok) throw new Error(`Audio request failed: ${response.status}`)
        audioBufferRef.current = await context.decodeAudioData(await response.arrayBuffer())
      }
      startLoop()
    } catch {
      return
    }
  }, [startLoop])

  const showNote = useCallback(async () => {
    if (!enabled) return
    cancelTyping()
    setTypedText('')
    isOpenRef.current = true
    setIsOpen(true)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      isTypingRef.current = false
      setTypedText(WEEKLY_NOTE.body)
      return
    }
    isTypingRef.current = true
    let context = audioContextRef.current
    try {
      if (!context) {
        const AudioContextConstructor = window.AudioContext || window.webkitAudioContext
        if (!AudioContextConstructor) throw new Error('Web Audio is unavailable in this browser.')
        context = new AudioContextConstructor()
        audioContextRef.current = context
      }
      const resumePromise = context.resume()
      startTyping()
      await resumePromise
      await loadAndPlaySound(context)
    } catch {
      if (!typingTimerRef.current) startTyping()
    }
  }, [cancelTyping, enabled, loadAndPlaySound, startTyping])
  const closeNote = useCallback(() => {
    isOpenRef.current = false
    cancelTyping()
    setIsOpen(false)
  }, [cancelTyping])

  useEffect(() => {
    if (!isOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') closeNote()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [closeNote, isOpen])

  useEffect(() => () => {
    isOpenRef.current = false
    cancelTyping()
    audioContextRef.current?.close()
  }, [cancelTyping])

  
  return (
    <>
      <button
        className="journal-weekly-note-trigger"
        type="button"
        disabled={!enabled}
        onClick={showNote}
        aria-label={enabled ? 'Show this week’s note' : 'Weekly note is turned off in Settings'}
      >
        <span className="journal-weekly-note-kicker">{WEEKLY_NOTE.kicker}</span>
        <strong>{enabled ? WEEKLY_NOTE.title : 'Weekly note is off.'}</strong>
        <span className="journal-weekly-note-action">{enabled ? 'Show note' : 'Turn it on in Settings'} <i aria-hidden="true">↗</i></span>
      </button>
      {isOpen && <div className="weekly-note-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeNote() }}>
        <section className="weekly-note-dialog" role="dialog" aria-modal="true" aria-labelledby="weekly-note-title">
          <button className="weekly-note-close" type="button" aria-label="Close weekly note" onClick={closeNote}>×</button>
          <header className="weekly-note-heading">
            <span className="settings-kicker">{WEEKLY_NOTE.kicker}</span>
            <h2 id="weekly-note-title">{WEEKLY_NOTE.title}</h2>
          </header>
          <article className="weekly-note-paper">
            <div className="weekly-note-meta"><span>{WEEKLY_NOTE.metaLeft}</span><span>{WEEKLY_NOTE.metaRight}</span></div>
            <p className="weekly-note-typed" aria-label={WEEKLY_NOTE.body} aria-live="off">{typedText}<span className="weekly-note-caret" aria-hidden="true" /></p>
            <div className="weekly-note-focus">
              <span className="weekly-note-focus-label">{WEEKLY_NOTE.focusLabel}</span>
              <p>{WEEKLY_NOTE.focusAction}</p>
            </div>
          </article>
          <div className="weekly-note-footer"><span>{WEEKLY_NOTE.footer}</span><button className="weekly-note-dismiss" type="button" onClick={closeNote}>Close note <span aria-hidden="true">→</span></button></div>
        </section>
      </div>}
    </>
  )
}
