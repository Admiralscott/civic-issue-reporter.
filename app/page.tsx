import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import type { UserRole } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function Home() {
  const reqHeaders = headers()
  const host = reqHeaders.get('host') ?? ''
  const isPort3001 = host.includes(':3001')
  const surface = process.env.NEXT_PUBLIC_APP_SURFACE || (isPort3001 ? 'admin' : 'citizen')

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (surface === 'admin') {
    if (!user) redirect('/auth/admin')

    const { data } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single<{ role: UserRole }>()

    const role = data?.role
    if (role === 'department') redirect('/queue')
    if (role === 'admin') redirect('/overview')
    redirect('/auth/admin')
  } else {
    // Citizen portal is publicly browseable; authentication is only needed
    // for account-specific actions such as submitting a report.
    if (!user) redirect('/home')

    const { data } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single<{ role: UserRole }>()

    const role = data?.role
    if (role === 'department') redirect('/queue')
    if (role === 'admin') redirect('/overview')
    redirect('/home')
  }
}
