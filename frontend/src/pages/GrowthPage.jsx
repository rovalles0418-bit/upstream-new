import { useEffect, useState } from 'react'
import { Check, Zap } from 'lucide-react'
import { getJson, postJson } from '../api/client'

export default function GrowthPage() {
  const [growth, setGrowth] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')

  const load = () => {
    setErr('')
    getJson('/growth')
      .then(setGrowth)
      .catch((e) => setErr(e.message || 'Failed to load growth'))
  }

  useEffect(() => {
    load()
  }, [])

  async function completeNode(id) {
    setBusy(id)
    try {
      await postJson(`/growth/nodes/${id}/complete`)
      load()
    } catch (e) {
      setErr(e.message || 'Could not update node')
    } finally {
      setBusy('')
    }
  }

  if (!growth) {
    return <p className="text-white/50">{err || 'Loading growth path…'}</p>
  }

  if (growth.laneLocked) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-white">Growth Skill Tree</h1>
        <p className="rounded-xl border border-amber-500/35 bg-amber-950/30 px-4 py-3 text-sm text-amber-50">{growth.notice}</p>
      </div>
    )
  }

  const pct = growth.pathPercent
  const done = growth.completedNodes
  const total = growth.totalNodes

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-white">Growth Skill Tree</h1>
        <p className="mt-2 text-sm text-white/55">
          Complete real in-app actions to unlock nodes and ascend your path.
        </p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-500 transition-[width]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-white/50">
          {pct}% skill path complete ({done}/{total}).
        </p>
      </div>

      {err ? (
        <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-200">{err}</p>
      ) : null}

      <ul className="flex flex-col gap-4">
        {growth.nodes.map((n) => (
          <li key={n.id} className="rounded-2xl border border-white/10 bg-[#0a1320] p-4">
            <div className="mb-2 flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold text-white">{n.title}</h2>
              {n.status === 'done' ? (
                <span className="flex items-center gap-1 rounded-full bg-blue-600/30 px-2 py-0.5 text-xs font-medium text-sky-200">
                  <Check className="h-3 w-3" />
                  Done
                </span>
              ) : (
                <span className="flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-200">
                  <Zap className="h-3 w-3" />
                  Active
                </span>
              )}
            </div>
            <p className="text-sm text-white/55">{n.description}</p>
            <div className="mt-3 rounded-xl border border-white/5 bg-[#0f121d] p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-white/40">Task</p>
              <p className="mt-1 font-medium text-white">{n.taskLabel}</p>
              <p className="mt-1 text-xs text-white/45">{n.taskHint}</p>
            </div>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs text-white/50">
                <span>
                  {n.progressCurrent} / {n.progressTarget} {n.progressLabel}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-500 transition-[width]"
                  style={{
                    width: `${Math.min(100, (n.progressCurrent / Math.max(n.progressTarget, 1)) * 100)}%`,
                  }}
                />
              </div>
            </div>
            {n.status !== 'done' ? (
              <button
                type="button"
                disabled={busy === n.id}
                onClick={() => completeNode(n.id)}
                className="mt-3 w-full rounded-xl border border-white/15 py-2 text-sm text-white/80 hover:bg-white/5 disabled:opacity-50"
              >
                Mark node complete (demo)
              </button>
            ) : (
              <p className="mt-3 flex items-center gap-1 text-xs text-sky-300">
                <Check className="h-3.5 w-3.5" />
                {n.progressLabel}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
