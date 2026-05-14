import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Bot, Paperclip } from 'lucide-react'
import { getJson, postMessageThread } from '../api/client'
import { useApp } from '../context/AppContext'
import GlowCard from '../components/GlowCard'
import DemoCallOverlay from '../components/DemoCallOverlay'

export default function ChatPage() {
  const { peerId } = useParams()
  const navigate = useNavigate()
  const attachRef = useRef(null)
  const { refreshSummary, setModerationAlert } = useApp()
  const [peer, setPeer] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [sending, setSending] = useState(false)
  const [call, setCall] = useState(null)
  const [attachHint, setAttachHint] = useState('')

  useEffect(() => {
    let cancelled = false
    setErr('')
    Promise.all([getJson(`/messages/peer/${peerId}`), getJson(`/messages/threads/${peerId}`)])
      .then(([p, t]) => {
        if (!cancelled) {
          setPeer(p)
          setMessages(t.messages ?? [])
        }
      })
      .catch((e) => {
        if (!cancelled) setErr(e.message || 'Could not open thread')
      })
    return () => {
      cancelled = true
    }
  }, [peerId])

  async function send() {
    if (!text.trim()) return
    setSending(true)
    setErr('')
    try {
      const data = await postMessageThread(peerId, text.trim())
      if (data.moderated) {
        setModerationAlert(data)
        return
      }
      setText('')
      setMessages(data.thread?.messages ?? [])
      await refreshSummary()
    } catch (e) {
      setErr(e.message || 'Send failed')
    } finally {
      setSending(false)
    }
  }

  if (err && !peer) {
    return (
      <div className="flex flex-col gap-3">
        <Link to="/messages" className="inline-flex w-fit items-center gap-1 text-sm" style={{ color: 'var(--up-accent)' }}>
          <ArrowLeft className="h-4 w-4" />
          Messages
        </Link>
        <p className="text-red-300">{err}</p>
      </div>
    )
  }

  const isAi = Boolean(peer?.isAi)

  useEffect(() => {
    if (!attachHint) return
    const t = setTimeout(() => setAttachHint(''), 3200)
    return () => clearTimeout(t)
  }, [attachHint])

  return (
    <div className="relative flex flex-1 flex-col gap-3">
      <Link to="/messages" className="inline-flex w-fit items-center gap-1 text-sm" style={{ color: 'var(--up-accent)' }}>
        <ArrowLeft className="h-4 w-4" />
        Messages
      </Link>

      {peer ? (
        <GlowCard className="p-4">
          <div className="flex gap-3">
            <img
              src={peer.avatarUrl}
              alt=""
              className="h-14 w-14 rounded-full object-cover ring-2 ring-white/10"
              style={{ boxShadow: '0 0 calc(20px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 30%, transparent)' }}
            />
            <div>
              <p className="flex flex-wrap items-center gap-2 text-lg font-semibold text-white">
                {peer.name}
                {isAi ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/60">
                    <Bot className="h-3 w-3" style={{ color: 'var(--up-accent)' }} />
                    Upstream sim
                  </span>
                ) : null}
              </p>
              <p className="text-sm text-[var(--up-muted)]">{peer.bio}</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCall({ mode: 'audio' })}
              className="rounded-full border border-white/12 py-2.5 text-sm font-medium text-white/90 transition hover:border-[color:var(--up-accent)] hover:bg-white/5"
            >
              Call
            </button>
            <button
              type="button"
              onClick={() => setCall({ mode: 'video' })}
              className="rounded-full border border-white/12 py-2.5 text-sm font-medium text-white/90 transition hover:border-[color:var(--up-accent)] hover:bg-white/5"
            >
              Video
            </button>
            <button
              type="button"
              onClick={() => navigate('/messages#friends')}
              className="col-span-2 rounded-full border py-2.5 text-sm font-medium transition hover:brightness-110"
              style={{
                borderColor: 'color-mix(in oklab, var(--up-accent) 40%, transparent)',
                color: 'color-mix(in oklab, var(--up-accent) 85%, white)',
                background: 'color-mix(in oklab, var(--up-accent) 10%, transparent)',
              }}
            >
              Friends
            </button>
          </div>
        </GlowCard>
      ) : null}

      <div className="flex min-h-[220px] flex-1 flex-col rounded-[var(--up-radius)] border border-white/10 bg-black/30">
        {err ? <p className="p-3 text-sm text-red-300">{err}</p> : null}
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
          {messages.length === 0 ? (
            <p className="m-auto max-w-[16rem] text-center text-sm text-[var(--up-muted)]">
              {isAi
                ? 'Say hi — this sim answers instantly with rule-based wit (no external AI keys).'
                : `Start the conversation with ${peer?.name ?? 'this peer'}.`}
            </p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm ${
                  m.from === 'me' ? 'ml-auto text-white' : 'mr-auto text-white/90'
                }`}
                style={
                  m.from === 'me'
                    ? {
                        background: 'color-mix(in oklab, var(--up-accent) 42%, #0c1c38)',
                        boxShadow: '0 0 calc(18px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 18%, transparent)',
                      }
                    : {
                        background: 'rgba(255,255,255,0.07)',
                        borderLeft: m.ai ? '3px solid var(--up-accent)' : undefined,
                        boxShadow: m.ai
                          ? '0 0 calc(20px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 12%, transparent)'
                          : undefined,
                      }
                }
              >
                {m.ai ? (
                  <span className="mb-1 block text-[9px] font-semibold uppercase tracking-wide text-[color:var(--up-accent)]">
                    Sim reply
                  </span>
                ) : null}
                {m.text}
              </div>
            ))
          )}
        </div>
        <div className="flex items-center gap-2 border-t border-white/10 p-3">
          <input
            ref={attachRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) setAttachHint(`“${f.name}” noted — inline image sends ship next.`)
              e.target.value = ''
            }}
          />
          <button
            type="button"
            onClick={() => attachRef.current?.click()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 text-white/60 transition hover:border-white/25 hover:text-white/85"
            aria-label="Attach image"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
            placeholder={`Message ${peer?.name ?? ''}`}
            className="min-w-0 flex-1 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm text-white outline-none"
            style={{ boxShadow: 'inset 0 0 0 1px color-mix(in oklab, var(--up-accent) 15%, transparent)' }}
          />
          <button
            type="button"
            disabled={sending}
            onClick={send}
            className="shrink-0 rounded-full px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            style={{
              background: 'color-mix(in oklab, var(--up-accent) 50%, #0a1a30)',
              boxShadow: '0 0 calc(18px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 22%, transparent)',
            }}
          >
            Send
          </button>
        </div>
        {attachHint ? (
          <p className="border-t border-white/5 px-3 py-2 text-center text-[11px] text-[var(--up-muted)]">{attachHint}</p>
        ) : null}
      </div>

      {call && peer ? (
        <DemoCallOverlay
          open
          mode={call.mode}
          peerName={peer.name}
          peerAvatarUrl={peer.avatarUrl}
          isAi={isAi}
          onClose={() => setCall(null)}
        />
      ) : null}
    </div>
  )
}
