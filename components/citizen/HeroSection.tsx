import Link from 'next/link'
import { ArrowRight, PlusCircle, FileText, MapPin, ShieldCheck } from 'lucide-react'

const HIGHLIGHTS = [
  {
    href: '/report',
    title: 'Report an Issue',
    description: 'Submit road damage, water leaks, garbage, or safety concerns with photo proof and GPS.',
    icon: PlusCircle,
    accent: 'text-[#C4511E]',
    bg: 'bg-[#C4511E]/10',
  },
  {
    href: '/my-reports',
    title: 'Track Your Reports',
    description: 'Follow real-time progress updates, department notes, and verified resolution photos.',
    icon: FileText,
    accent: 'text-[#558b2f]',
    bg: 'bg-[#8bc34a]/15',
  },
  {
    href: '/map',
    title: 'Explore the Issue Map',
    description: 'View active pending and in-progress civic issues reported across your neighborhood.',
    icon: MapPin,
    accent: 'text-[#21618c]',
    bg: 'bg-[#3498db]/15',
  },
]

export default function HeroSection() {
  return (
    <section className="relative">
      {/* Full-width Hero Banner */}
      <div className="relative min-h-[420px] sm:min-h-[480px] flex items-center overflow-hidden bg-gray-900">
        <img
          src="/citizen-bg.jpg"
          alt="Citizens united for a better city"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Strong dark editorial overlay for crisp legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-900/75 to-gray-900/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-transparent to-gray-950/30" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pb-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 text-amber-200 text-[11px] font-bold uppercase tracking-widest mb-5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Official Municipal Citizen Portal</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08]">
              Report. Track.
              <span className="block text-[#8bc34a]">Resolve.</span>
            </h1>

            <p className="mt-4 text-base sm:text-lg text-gray-200 max-w-xl leading-relaxed">
              Submit neighborhood issues in seconds, follow live departmental action, and help keep our city clean, safe, and connected.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/report"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#C4511E] hover:bg-[#A83D0C] text-white font-bold text-sm tracking-wide shadow-lg transition active:scale-[0.98]"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report an Issue</span>
              </Link>
              <Link
                href="/my-reports"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-[#F4F1EA] text-gray-900 font-bold text-sm tracking-wide shadow-lg transition active:scale-[0.98]"
              >
                <span>View My Reports</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Three Highlight Cards overlapping the bottom edge of the hero */}
      <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {HIGHLIGHTS.map(({ href, title, description, icon: Icon, accent, bg }) => (
            <Link
              key={href}
              href={href}
              className="group relative bg-white rounded-xl p-6 shadow-lg hover:shadow-xl border border-gray-200/80 transition-all duration-200 hover:-translate-y-0.5 overflow-hidden flex flex-col justify-between"
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl ${bg} ${accent} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0 pr-4">
                  <h2 className="text-base font-extrabold text-gray-900 group-hover:text-[#C4511E] transition">
                    {title}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>

              {/* Subtle corner arrow badge matching reference design */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 right-0 w-10 h-10 bg-gray-900 group-hover:bg-[#C4511E] transition-colors flex items-end justify-end p-2"
                style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
              >
                <ArrowRight className="w-3.5 h-3.5 text-white" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

