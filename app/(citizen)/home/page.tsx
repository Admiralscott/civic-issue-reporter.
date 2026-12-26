import type { Metadata } from 'next'
import Link from 'next/link'
import HeroSection from '@/components/citizen/HeroSection'
import StatsStrip from '@/components/citizen/StatsStrip'
import RecentReports from '@/components/citizen/RecentReports'
import ServiceCards from '@/components/citizen/ServiceCards'
import { Send, ClipboardCheck, Wrench, CheckCircle2, Mail, Phone, Clock } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Home',
  description: 'CivicTrack Citizen Portal — Report civic issues, track live progress, and explore municipal services.',
}

const STEPS = [
  {
    number: '01',
    title: 'Submit',
    description: 'Choose a category, attach photo proof, pin the exact GPS location, and send your report.',
    icon: Send,
    color: 'bg-[#C4511E] text-white',
    ring: 'ring-[#C4511E]/20',
  },
  {
    number: '02',
    title: 'Acknowledged',
    description: 'The responsible municipal department receives, reviews, and formally logs your request.',
    icon: ClipboardCheck,
    color: 'bg-gray-900 text-white',
    ring: 'ring-gray-900/15',
  },
  {
    number: '03',
    title: 'In Progress',
    description: 'Field engineers and service crews are dispatched to inspect and resolve the reported problem.',
    icon: Wrench,
    color: 'bg-amber-600 text-white',
    ring: 'ring-amber-600/20',
  },
  {
    number: '04',
    title: 'Resolved',
    description: 'Receive confirmation updates and verified proof of resolution once the work is complete.',
    icon: CheckCircle2,
    color: 'bg-[#8bc34a] text-white',
    ring: 'ring-[#8bc34a]/25',
  },
]

export default function CitizenHomePage() {
  return (
    <div className="w-full">
      {/* 1. Hero Section + Three Highlight Cards */}
      <HeroSection />

      {/* 2. Citizen Report Statistics Strip (Supabase, scoped to logged-in user) */}
      <StatsStrip />

      {/* 3. How It Works Section (4 Steps) */}
      <section className="py-12 sm:py-16 bg-white border-y border-gray-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C4511E]">
              Simple Process
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
              How It Works
            </h2>
            <div className="w-12 h-1 bg-[#C4511E] rounded-full mx-auto mt-3" />
            <p className="text-sm text-gray-600 mt-3">
              From reporting a street issue to verified completion, follow every step transparently.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Subtle connecting line on desktop */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-7 left-[12.5%] right-[12.5%] h-0.5 bg-gray-200 z-0"
            />

            {STEPS.map(({ number, title, description, icon: Icon, color, ring }) => (
              <div
                key={number}
                className="relative z-10 flex flex-col items-center text-center px-3"
              >
                <div className={`w-14 h-14 rounded-2xl ${color} ring-8 ${ring} shadow-md flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-extrabold tracking-widest text-[#C4511E] uppercase">
                  Step {number}
                </span>
                <h3 className="text-base font-extrabold text-gray-900 mt-1">{title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-2">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Recent Activity (3 Most Recent Reports for Logged-in User) */}
      <RecentReports />

      {/* 5. Service Departments Section */}
      <ServiceCards />

      {/* 6. Municipal Portal Footer */}
      <footer className="bg-gray-900 text-gray-300 border-t-4 border-[#C4511E]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5">
                <img
                  src="/emblem.png"
                  alt="CivicTrack Emblem"
                  className="w-9 h-9 object-contain rounded-full bg-white p-1"
                />
                <div>
                  <p className="font-black text-white tracking-wide uppercase text-base">
                    CivicTrack
                  </p>
                  <p className="text-[11px] text-amber-300 font-semibold uppercase tracking-wider">
                    Citizen Service Portal
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-gray-400 mt-3 leading-relaxed max-w-xs">
                Empowering residents to report civic issues, track municipal action, and build a cleaner, safer city together.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-3">
                Quick Links
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/home" className="text-gray-400 hover:text-white transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/report" className="text-gray-400 hover:text-white transition">
                    Report an Issue
                  </Link>
                </li>
                <li>
                  <Link href="/my-reports" className="text-gray-400 hover:text-white transition">
                    My Reports
                  </Link>
                </li>
                <li>
                  <Link href="/map" className="text-gray-400 hover:text-white transition">
                    Community Issue Map
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-3">
                Municipal Support
              </h3>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#8bc34a] shrink-0" />
                  <span>support@civictrack.gov</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#8bc34a] shrink-0" />
                  <span>Helpline: 1800-120-CIVIC</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#8bc34a] shrink-0" />
                  <span>Mon – Sat, 9:00 AM – 6:00 PM</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
            <p>© {new Date().getFullYear()} CivicTrack Municipal Portal. All rights reserved.</p>
            <p>Public Grievance &amp; Civic Issue Resolution System</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

