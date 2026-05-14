import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react'

function stopStream(stream) {
  if (!stream) return
  stream.getTracks().forEach((t) => t.stop())
}

export default function DemoCallOverlay({ open, mode, peerName, peerAvatarUrl, isAi, onClose }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [phase, setPhase] = useState('idle')
  const [error, setError] = useState('')
  const [muted, setMuted] = useState(false)
  const [videoOff, setVideoOff] = useState(false)
  const [facingMode, setFacingMode] = useState('user')
  const ringTimerRef = useRef(null)

  const release = useCallback(() => {
    if (ringTimerRef.current) {
      clearTimeout(ringTimerRef.current)
      ringTimerRef.current = null
    }
    stopStream(streamRef.current)
    streamRef.current = null
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  useEffect(() => {
    if (!open) {
      release()
      setPhase('idle')
      setError('')
      setMuted(false)
      setVideoOff(false)
      return
    }

    let cancelled = false

    async function start() {
      setPhase('preparing')
      setError('')
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: mode === 'video' ? { facingMode } : false,
        })
        if (cancelled) {
          stopStream(stream)
          return
        }
        streamRef.current = stream
        if (mode === 'video' && videoRef.current) {
          videoRef.current.srcObject = stream
          try {
            await videoRef.current.play()
          } catch {
            /* autoplay policies — user already tapped to open */
          }
        }
        setPhase('ringing')
        ringTimerRef.current = setTimeout(() => {
          if (!cancelled) setPhase('connected')
        }, 900)
      } catch (e) {
        if (!cancelled) {
          setError(
            e?.name === 'NotAllowedError'
              ? 'Microphone or camera permission was blocked. Allow access in your browser to try the demo call.'
              : e?.message || 'Could not start the demo call.',
          )
          setPhase('error')
        }
      }
    }

    start()

    return () => {
      cancelled = true
      release()
    }
  }, [open, mode, facingMode, release])

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const toggleMute = () => {
    const s = streamRef.current
    if (!s) return
    const next = !muted
    s.getAudioTracks().forEach((t) => {
      t.enabled = !next
    })
    setMuted(next)
  }

  const toggleVideo = () => {
    if (mode !== 'video') return
    const s = streamRef.current
    if (!s) return
    const next = !videoOff
    s.getVideoTracks().forEach((t) => {
      t.enabled = !next
    })
    setVideoOff(next)
  }

  const flipCamera = async () => {
    if (mode !== 'video' || phase !== 'connected') return
    setFacingMode((f) => (f === 'user' ? 'environment' : 'user'))
  }

  const end = () => {
    release()
    onClose()
  }

  if (!open) return null

  const showLocalVideo = mode === 'video' && phase !== 'error' && !error

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/92 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-call-title"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p id="demo-call-title" className="text-sm font-semibold text-white">
            {mode === 'video' ? 'Video call' : 'Voice call'} · demo
          </p>
          <p className="text-xs text-white/50">
            {peerName}
            {isAi ? ' · Upstream sim (no PSTN or WebRTC signaling yet)' : ' · Local preview only until signaling ships'}
          </p>
        </div>
        <span className="rounded-full border border-amber-400/40 bg-amber-950/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-100">
          Investor preview
        </span>
      </div>

      <div className="relative flex flex-1 flex-col overflow-hidden">
        {error || phase === 'error' ? (
          <div className="m-auto max-w-sm px-6 text-center">
            <p className="text-sm text-red-200">{error || 'Call could not start.'}</p>
            <button
              type="button"
              onClick={end}
              className="mt-6 rounded-full bg-white/10 px-6 py-2.5 text-sm font-medium text-white hover:bg-white/15"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
              <div className="relative">
                <img
                  src={peerAvatarUrl}
                  alt=""
                  className="h-28 w-28 rounded-full object-cover ring-4 ring-white/15"
                  style={{
                    boxShadow:
                      phase === 'connected'
                        ? '0 0 calc(40px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 45%, transparent)'
                        : undefined,
                  }}
                />
                {phase === 'ringing' || phase === 'preparing' ? (
                  <span className="absolute inset-0 animate-ping rounded-full border-2 border-[color:var(--up-accent)] opacity-40" />
                ) : null}
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-white">{peerName}</p>
                <p className="mt-1 text-sm text-white/55">
                  {phase === 'preparing' && 'Preparing devices…'}
                  {phase === 'ringing' && 'Connecting demo session…'}
                  {phase === 'connected' && (isAi ? 'Sim on the line — your mic & camera are local only.' : 'Connected for preview — signaling comes next.')}
                </p>
              </div>
            </div>

            {showLocalVideo ? (
              <div className="absolute bottom-28 right-4 w-[38%] max-w-[180px] overflow-hidden rounded-2xl border border-white/20 bg-black/60 shadow-2xl">
                <video ref={videoRef} className="aspect-[3/4] w-full object-cover" playsInline muted />
                {videoOff ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-xs text-white/70">
                    Camera off
                  </div>
                ) : null}
              </div>
            ) : null}

            {mode === 'audio' && phase === 'connected' ? (
              <p className="absolute bottom-28 left-1/2 max-w-[18rem] -translate-x-1/2 text-center text-xs text-white/60">
                {muted ? (
                  <>
                    <span className="text-amber-200/90">Muted</span> — tap the mic to go live for this demo.
                  </>
                ) : (
                  <>
                    <span className="text-[color:var(--up-accent)]">Microphone live</span> — audio stays on-device; no dial-out yet.
                  </>
                )}
              </p>
            ) : null}
          </>
        )}
      </div>

      {!(error || phase === 'error') ? (
        <div
          className="flex items-center justify-center gap-4 border-t border-white/10 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          style={{ background: 'color-mix(in oklab, #0a0f18 88%, transparent)' }}
        >
          <button
            type="button"
            onClick={toggleMute}
            disabled={phase === 'preparing'}
            className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/15 disabled:opacity-40"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </button>
          {mode === 'video' ? (
            <>
              <button
                type="button"
                onClick={toggleVideo}
                disabled={phase !== 'connected'}
                className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/15 disabled:opacity-40"
                aria-label={videoOff ? 'Camera on' : 'Camera off'}
              >
                {videoOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
              </button>
              <button
                type="button"
                onClick={flipCamera}
                disabled={phase !== 'connected'}
                className="hidden h-14 min-w-[5rem] rounded-full border border-white/15 bg-white/10 px-3 text-xs font-medium text-white/90 hover:bg-white/15 disabled:opacity-40 sm:block"
                aria-label="Flip camera"
              >
                Flip
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={end}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-900/40 hover:bg-red-500"
            aria-label="End call"
          >
            <PhoneOff className="h-6 w-6" />
          </button>
        </div>
      ) : null}

      {mode === 'video' && phase === 'connected' ? (
        <button
          type="button"
          onClick={flipCamera}
          className="absolute bottom-[5.5rem] left-4 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur sm:hidden"
        >
          Flip camera
        </button>
      ) : null}
    </div>
  )
}
