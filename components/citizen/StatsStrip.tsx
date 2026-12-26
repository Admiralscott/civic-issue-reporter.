'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FileText, CheckCircle2, Clock, AlertCircle, RefreshCw } from 'lucide-react'

interface Stats {
  total: number
  resolved: number
  pending: number
}

export default function StatsStrip() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)

  const loadStats = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()

      if (currentRequestId !== requestId.current) return

      if (authError) {
        setError(authError.message)
        setStats(null)
        return
      }

      if (!user) {
        setError('Please sign in to view your report statistics.')
        setStats(null)
        return
      }

      const { data, count, error: queryError } = await supabase
        .from('reports')
        .select('status', { count: 'exact' })
        .eq('citizen_id', user.id)

      if (currentRequestId !== requestId.current) return

      if (queryError) {
        setError(queryError.message)
        setStats(null)
        return
      }

      const rows = data ?? []
      setStats({
        total: count ?? rows.length,
        resolved: rows.filter((r) => r.status === 'resolved' || r.status === 'closed').length,
        pending: rows.filter((r) => r.status === 'pending').length,
      })
    } catch (err) {
      if (currentRequestId !== requestId.current) return
      setError(err instanceof Error ? err.message : 'Unable to load your statistics right now.')
      setStats(null)
    } finally {
      if (currentRequestId === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStats()
    const supabase = createClient()
    const channel = supabase.channel('realtime_home_stats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => loadStats())
      .subscribe()

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') loadStats()
    }
    window.addEventListener('focus', loadStats)
    document.addEventListener('visibilitychange', refreshWhenVisible)

    return () => {
      requestId.current += 1
      window.removeEventListener('focus', loadStats)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
      supabase.removeChannel(channel)
    }
  }, [loadStats])

  const cards = [
    {
      label: 'Total Submitted',
      sublabel: 'All reports you have filed',
      value: stats?.total ?? 0,
      icon: FileText,
      borderColor: 'border-t-[#C4511E]',
      iconBg: 'bg-[#C4511E]/10 text-[#C4511E]',
      valueColor: 'text-gray-900',
    },
    {
      label: 'Resolved',
      sublabel: 'Completed & closed issues',
      value: stats?.resolved ?? 0,
      icon: CheckCircle2,
      borderColor: 'border-t-[#8bc34a]',
      iconBg: 'bg-[#8bc34a]/15 text-[#558b2f]',
      valueColor: 'text-[#33691e]',
    },
    {
      label: 'Pending',
      sublabel: 'Awaiting department review',
      value: stats?.pending ?? 0,
      icon: Clock,
      borderColor: 'border-t-amber-500',
      iconBg: 'bg-amber-50 text-amber-700',
      valueColor: 'text-amber-700',
    },
  ]

  return (
    <section className="py-12 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C4511E]">
              Your Impact
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-0.5">
              My Civic Report Summary
            </h2>
          </div>
          {!loading && error && (
            <button
              type="button"
              onClick={loadStats}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C4511E] hover:underline self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          )}
        </div>

        {error && !loading && (
          <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={loadStats}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {cards.map(({ label, sublabel, value, icon: Icon, borderColor, iconBg, valueColor }) => (
            <div
              key={label}
              className={`bg-white rounded-xl border border-gray-200 border-t-4 ${borderColor} p-6 shadow-sm flex items-center justify-between gap-4`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  {label}
                </p>
                {loading ? (
                  <div className="h-9 w-16 bg-gray-200 rounded-md animate-pulse mt-2" />
                ) : (
                  <p className={`text-4xl font-black tracking-tight mt-1 ${error ? 'text-gray-300' : valueColor}`}>
                    {error ? '—' : value}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">{sublabel}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

