import type { Metadata } from 'next'
import ReportForm from '@/components/citizen/ReportForm'

export const metadata: Metadata = { title: 'Report an Issue' }

export default function ReportPage() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] w-full bg-[#F5F1E8] px-4 py-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl p-5 border border-gray-200 shadow-sm mb-5">
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Report an Issue</h1>
        <p className="text-gray-600 text-sm mt-1 font-medium">Help your community by reporting local problems</p>
      </div>
      <div className="max-w-7xl mx-auto"><ReportForm /></div>
    </div>
  )
}
