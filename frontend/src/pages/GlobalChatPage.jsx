import { useEffect, useRef, useState } from 'react'
import { getJson, postJson } from '../api/client'

export default function GlobalChatPage() {
  const [data, setData] = useState({ messages: [] })
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const bottomRef = useRef(null)

  const load = () => {
    getJson('/global-chat/messages')
      .then(setData)
      .catch((e) => setErr(e.message || 'Could not load river'))
  }

  useEffect(() => {
    load()
    const id = setInterval(load, 8000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [data.messages?.length])

  async function send() {
    if (!text.trim()) return
    setErr('')
    try {
      const res = await postJson('/global-chat/messages', { text: text.trim() })
      setText('')
      if (res.messages) setData({ messages: res.messages })
      else load()
    } catch (e) {
      setErr(e.message || 'Send failed')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-sky-300">Global river</h1>
        <p className="mt-1 text-sm text-[var(--up-muted)]">
          One shared space for everyone signed in. Messages use the same automated moderation as direct chats.
        </p>
      </div>

      {err ? <p className="rounded-xl border border-red-500/30 bg-red-950/30 px-3 py-2 text-sm text-red-100">{err}</p> : null}

      <div className="flex max-h-[min(28rem,55vh)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/35">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {(data.messages || []).map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl border px-3 py-2 text-sm ${
                m.system ? 'border-white/10 bg-white/5 text-white/70' : 'border-white/8 bg-black/30 text-white/90'
              }`}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wide text-white/45">
                {m.displayName}
                {m.system ? ' · system' : ''}
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words">{m.text}</p>
              <p className="mt-1 text-[10px] text-white/30">{m.at ? new Date(m.at).toLocaleString() : ''}</p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <div className="flex gap-2 border-t border-white/10 p-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
            placeholder="Say something to the whole river…"
            className="min-w-0 flex-1 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm text-white outline-none"
          />
          <button
            type="button"
            onClick={send}
            className="shrink-0 rounded-full px-4 py-2 text-sm font-medium text-white"
            style={{
              background: 'color-mix(in oklab, var(--up-accent) 48%, #0a1a30)',
              boxShadow: '0 0 18px color-mix(in oklab, var(--up-accent) 22%, transparent)',
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
