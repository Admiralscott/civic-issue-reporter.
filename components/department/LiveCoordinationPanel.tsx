'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDistanceToNow } from '@/lib/utils/date'
import { TrendingUp, CheckCircle2, Clock, X } from 'lucide-react'

type ActivityReport = {
  id: string
  title: string
  status: string
  category: string
  created_at: string
  updated_at?: string
}

export default function LiveCoordinationPanel({ initialReports }: { initialReports: ActivityReport[] }) {
  const [open, setOpen] = useState(false)
  const [reports, setReports] = useState(initialReports)

  useEffect(() => {
    const supabase = createClient()
    const refresh = async () => {
      const { data } = await supabase
        .from('reports')
        .select('id, title, status, category, created_at, updated_at')
        .order('updated_at', { ascending: false })
        .limit(12)
      if (data) setReports(data)
    }
    const channel = supabase
      .channel('department-live-coordination')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, refresh)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  const activity = useMemo(() => reports.slice(0, 8), [reports])

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-slate-100 transition inline-flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-[#ED1C2E]" /> Live report coordination
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex justify-end" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-[#172B4D]/50 backdrop-blur-sm" />
          <aside className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <header className="bg-[#172B4D] text-white px-5 py-5 flex items-start justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/60 font-bold">Operations feed</p>
                <h2 className="text-xl font-black mt-1">Live report coordination</h2>
                <p className="text-xs text-white/70 mt-1">Updates automatically when reports change.</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="p-1.5 rounded-full hover:bg-white/10" aria-label="Close"><X className="w-5 h-5" /></button>
            </header>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activity.length === 0 ? <p className="text-center text-sm text-slate-400 py-12">No report activity yet.</p> : activity.map((report) => {
                const resolved = report.status === 'resolved' || report.status === 'closed'
                return <div key={report.id} className="flex gap-3 rounded-2xl border border-slate-200 p-4">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${resolved ? 'bg-emerald-100 text-emerald-700' : 'bg-red-50 text-[#ED1C2E]'}`}>
                    {resolved ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#172B4D] truncate">{report.title}</p>
                    <p className="text-xs text-slate-500 mt-1 capitalize">{report.category.replaceAll('_', ' ')} · {report.status.replaceAll('_', ' ')}</p>
                    <p className="text-[11px] text-slate-400 mt-2">{formatDistanceToNow(new Date(report.updated_at || report.created_at), { addSuffix: true })}</p>
                  </div>
                </div>
              })}
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
