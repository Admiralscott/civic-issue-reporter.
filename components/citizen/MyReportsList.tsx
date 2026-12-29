'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ensureAnonymousUser } from '@/lib/client-auth'
import type { Report } from '@/lib/types'
import ReportCard from '@/components/citizen/ReportCard'

export default function MyReportsList({
  allReports,
  queryError,
}: {
  allReports: Report[]
  queryError?: string | null
}) {
  const [reports, setReports] = useState<Report[]>(allReports)
  const [realtimeConnected, setRealtimeConnected] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    setReports(allReports)
  }, [allReports])

  useEffect(() => {
    const supabase = createClient()
    let active = true
    ensureAnonymousUser().then(async (user) => {
      const { data, error } = await supabase.from('reports').select('*').order('created_at', { ascending: false })
      if (error) {
        if (active) setLoadError(error.message)
        return
      }
      if (active) setLoadError(null)
      if (active && data) setReports(data as Report[])
    }).catch((error) => {
      if (active) setLoadError(error?.message ?? 'Unable to establish a citizen session.')
    })
    const channel = supabase
      .channel('realtime_my_reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, async (payload) => {
        const user = await ensureAnonymousUser().catch(() => null)
        if (!user || ((payload.new as any)?.citizen_id ?? (payload.old as any)?.citizen_id) !== user.id) return
        setReports((current) => {
          if (payload.eventType === 'INSERT') {
            const next = payload.new as Report
            return current.some((r) => r.id === next.id) ? current : [next, ...current]
          }
          if (payload.eventType === 'UPDATE') {
            const next = payload.new as Report
            return current.some((r) => r.id === next.id)
              ? current.map((r) => (r.id === next.id ? next : r))
              : [next, ...current]
          }
          if (payload.eventType === 'DELETE') {
            const old = payload.old as Report
            return current.filter((r) => r.id !== old.id)
          }
          return current
        })
      })
      .subscribe((status) => {
        setRealtimeConnected(status === 'SUBSCRIBED')
        if (process.env.NODE_ENV === 'development') {
          console.info('[MyReportsList] Realtime channel status:', status)
        }
      })

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [])

  return (
    <div className="space-y-4">
      {/* Realtime connection indicator */}
      <div className="flex items-center justify-end">
        <div className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
          realtimeConnected
            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
            : 'text-gray-500 bg-gray-50 border-gray-200'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${realtimeConnected ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
          <span>{realtimeConnected ? 'Live' : 'Connecting…'}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 p-1 bg-gray-200/80 rounded-2xl w-fit">
        <span className="px-4 py-2 rounded-xl bg-white text-gray-900 shadow-sm text-xs font-bold">
          Community Reports ({reports.length})
        </span>
      </div>

      {/* Show query error state distinctly from an empty result */}
      {queryError || loadError ? (
        <div className="text-center py-12 bg-red-50 rounded-3xl border border-red-200 p-6 shadow-sm">
          <p className="text-red-700 font-bold text-sm">Failed to load reports</p>
          <p className="text-red-500 text-xs mt-1">Database error: {queryError || loadError}</p>
          <p className="text-red-400 text-xs mt-2">Check your Supabase connection and RLS policies.</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
          <p className="text-gray-600 font-bold text-sm">No community reports yet</p>
          <p className="text-gray-400 text-xs mt-1">Submit a report to help your community.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      )}
    </div>
  )
}
