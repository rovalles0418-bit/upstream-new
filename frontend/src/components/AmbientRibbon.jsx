import { useApp } from '../context/AppContext'

export default function AmbientRibbon() {
  const { ambientLine } = useApp()
  if (!ambientLine?.trim()) return null
  return (
    <p className="ambient-ribbon mx-auto max-w-md px-5 pb-2 text-center text-[11px] italic leading-snug text-white/40">
      {ambientLine}
    </p>
  )
}
