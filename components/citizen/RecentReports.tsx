'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import StatusBadge from '@/components/shared/StatusBadge'
import { CATEGORY_EMOJI } from '@/lib/utils/constants'
import { formatDistanceToNow } from '@/lib/utils/date'
import type { ReportCategory, ReportStatus } from '@/lib/types'
import { ArrowRight, Calendar, MapPin, AlertCircle, RefreshCw, Inbox, PlusCircle } from 'lucide-react'

interface RecentReportItem {
  id: string
  title: string
  status: ReportStatus
  category: ReportCategory
  address: string | null
  created_at: string
}

export default function RecentReports() {
  const [reports, setReports] = useState<RecentReportItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadRecent = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()

      if (authError) {
        setError(authError.message)
        setReports([])
        return
      }

      if (!user) {
        setError('Please sign in to view your recent reports.')
        setReports([])
        return
      }

      const { data, error: queryError } = await supabase
        .from('reports')
        .select('id, title, status, category, address, created_at')
        .eq('citizen_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3)

      if (queryError) {
        setError(queryError.message)
        setReports([])
        return
      }

      setReports((data ?? []) as RecentReportItem[])
    } catch (err: any) {
      setError(err?.message ?? 'Unable to load recent activity.')
      setReports([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRecent()
    const supabase = createClient()
    const channel = supabase.channel('realtime_home_recent_reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => loadRecent())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [loadRecent])

  return (
    <section className="py-12 sm:py-16 bg-[#F4F1EA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C4511E]">
              Recent Activity
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-0.5">
              Your Latest Reports
            </h2>
          </div>
          <Link
            href="/my-reports"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C4511E] hover:text-[#A83D0C] transition self-start sm:self-auto"
          >
            <span>View all in My Reports</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm animate-pulse space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg" />
                  <div className="w-20 h-5 bg-gray-200 rounded-full" />
                </div>
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="bg-white rounded-xl border border-red-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 text-red-700 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Could not load recent reports</p>
                <p className="text-xs text-red-600 mt-0.5">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadRecent}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && reports.length === 0 && (
          <div className="bg-white rounded-xl border border-dashed border-gray-300 p-10 text-center shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#F4F1EA] text-[#C4511E] flex items-center justify-center mx-auto mb-3">
              <Inbox className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">No reports submitted yet</h3>
            <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
              Spot a pothole, water leak, or overflowing bin? Submit your first report to help improve your neighborhood.
            </p>
            <Link
              href="/report"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C4511E] hover:bg-[#A83D0C] text-white text-sm font-bold transition shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report an Issue</span>
            </Link>
          </div>
        )}

        {!loading && !error && reports.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {reports.map((report) => (
              <Link
                key={report.id}
                href="/my-reports"
                className="group bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:border-[#C4511E]/50 transition flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-[#F4F1EA] border border-gray-200/70 flex items-center justify-center text-lg shrink-0">
                      {CATEGORY_EMOJI[report.category] ?? '📋'}
                    </div>
                    <StatusBadge status={report.status} />
                  </div>

                  <h3 className="font-bold text-gray-900 text-sm sm:text-base line-clamp-1 group-hover:text-[#C4511E] transition">
                    {report.title}
                  </h3>

                  {report.address && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-gray-500">
                      <MapPin className="w-3.5 h-3.5 text-[#C4511E] shrink-0" />
                      <span className="truncate">{report.address}</span>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span className="flex items-center gap-1" suppressHydrationWarning>
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDistanceToNow(new Date(report.created_at), { addSuffix: true })}
                  </span>
                  <span className="font-bold text-[#C4511E] group-hover:translate-x-0.5 transition inline-flex items-center gap-1">
                    Track <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

