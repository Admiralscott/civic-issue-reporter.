import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth'
import DepartmentCardList from '@/components/department/DepartmentCardList'
import { CONFIGURED_DEPARTMENTS } from '@/lib/utils/department-helpers'
import type { Department } from '@/lib/types'
import LiveCoordinationPanel from '@/components/department/LiveCoordinationPanel'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Department Portals · CivicTrack',
  description: 'Select a municipal department to view assigned civic reports and manage resolution workflows.',
}

export default async function QueuePage({
  searchParams,
}: {
  searchParams?: { dept?: string }
}) {
  // If dept query param is provided, seamlessly forward to the department route
  if (searchParams?.dept) {
    redirect(`/queue/${searchParams.dept}`)
  }

  const supabase = createClient()
  const user = await getCurrentUser()

  if (!user) {
    return (
      <div className="p-8 text-center text-gray-500">
        Please sign in to access the department queue.
      </div>
    )
  }

  let deptName = 'Municipal Department'
  if (user.id) {
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('role, department_id, departments(name)')
        .eq('id', user.id)
        .maybeSingle()

      if ((userData as any)?.departments?.name) {
        deptName = (userData as any).departments.name
      }
    } catch {}
  }

  let departments: Department[] = []
  let deptError: string | null = null
  const { data: dbDepts, error: deptQueryErr } = await supabase
    .from('departments')
    .select('*')
    .order('name')

  if (deptQueryErr) {
    console.error('[QueuePage] Departments query failed:', deptQueryErr.code, deptQueryErr.message)
    deptError = deptQueryErr.message
    departments = CONFIGURED_DEPARTMENTS // fallback to hardcoded list so the UI isn't empty
  } else {
    departments = dbDepts && dbDepts.length > 0 ? dbDepts : CONFIGURED_DEPARTMENTS
  }

  let reports: any[] = []
  let reportsError: string | null = null
  const { data: dbReports, error: repQueryErr } = await supabase
    .from('reports')
    .select('*, departments(name)')
    .order('priority_score', { ascending: false })

  if (repQueryErr) {
    console.error('[QueuePage] Reports query failed:', repQueryErr.code, repQueryErr.message)
    reportsError = repQueryErr.message
    reports = []
  } else {
    reports = dbReports ?? []
  }

  return (
    <>
      <section className="relative overflow-hidden rounded-none sm:rounded-3xl min-h-[330px] mb-8 bg-[#172B4D] text-white shadow-xl">
        <img src="/parliament-bg.png" alt="Government building" className="absolute inset-0 w-full h-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#172B4D]/95 via-[#172B4D]/70 to-[#172B4D]/20" />
        <div className="relative z-10 max-w-2xl px-6 py-12 sm:px-12 sm:py-16">
          <span className="inline-flex items-center rounded-full border border-white/50 px-3 py-1 text-xs font-semibold tracking-wide">
            Civic Service Operations
          </span>
          <h1 className="mt-5 text-4xl sm:text-5xl font-black tracking-tight leading-tight">
            Helping communities<br />move forward.
          </h1>
          <p className="mt-4 max-w-lg text-sm sm:text-base text-white/80">
            Review incoming civic reports, coordinate department action, and keep every public service request moving toward resolution.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#department-directory" className="rounded-full bg-[#ED1C2E] px-5 py-2.5 text-sm font-bold hover:bg-[#c91425] transition">Open department queue</a>
            <LiveCoordinationPanel initialReports={reports as any} />
          </div>
        </div>
      </section>
      {(deptError || reportsError) && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-2xl text-xs font-semibold text-red-800">
          ⚠️ Database query failed{deptError ? ` (departments: ${deptError})` : ''}{reportsError ? ` (reports: ${reportsError})` : ''}. Check Supabase connection and RLS policies.
        </div>
      )}
      <div id="department-directory">
      <DepartmentCardList
        initialDepartments={departments}
        initialReports={reports}
        userDeptName={deptName}
      />
      </div>
    </>
  )
}
