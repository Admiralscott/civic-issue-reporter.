import Link from 'next/link'
import { Droplets, Trash2, ShieldAlert, Hammer, ArrowRight, Mail } from 'lucide-react'

const SERVICES = [
  {
    name: 'Road & Infra',
    description: 'Potholes, damaged roads, broken pavements, and street signage repairs.',
    categories: 'Road Damage',
    email: 'roads@city.gov',
    color: '#d35400',
    bgLight: '#fbeee6',
    borderLight: '#edbb99',
    textDark: '#78281f',
    icon: Hammer,
  },
  {
    name: 'Water & Utilities',
    description: 'Water pipeline leaks, drainage blockages, streetlights, and electrical faults.',
    categories: 'Water Leak · Electrical',
    email: 'water@city.gov',
    color: '#3498db',
    bgLight: '#ebf5fb',
    borderLight: '#aed6f1',
    textDark: '#21618c',
    icon: Droplets,
  },
  {
    name: 'Sanitation',
    description: 'Garbage collection, illegal dumping clearance, street sweeping, and graffiti removal.',
    categories: 'Garbage · Graffiti',
    email: 'sanitation@city.gov',
    color: '#8bc34a',
    bgLight: '#f1f8e9',
    borderLight: '#c5e1a5',
    textDark: '#33691e',
    icon: Trash2,
  },
  {
    name: 'Public Safety',
    description: 'Emergency hazards, noise disturbances, fallen trees, and general civic assistance.',
    categories: 'Emergency · Noise · Other',
    email: 'safety@city.gov',
    color: '#ff851b',
    bgLight: '#fff4e6',
    borderLight: '#ffd8a8',
    textDark: '#b34700',
    icon: ShieldAlert,
  },
]

export default function ServiceCards() {
  return (
    <section className="py-12 sm:py-16 bg-white border-t border-gray-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C4511E]">
            Municipal Services
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
            Explore Our Service Departments
          </h2>
          <div className="w-12 h-1 bg-[#8bc34a] rounded-full mx-auto mt-3" />
          <p className="text-sm text-gray-600 mt-3">
            Every report is automatically routed to the responsible department for faster accountability and resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES.map(({ name, description, categories, email, color, bgLight, borderLight, textDark, icon: Icon }) => (
            <div
              key={name}
              style={{ borderTop: `4px solid ${color}` }}
              className="group bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div
                  style={{ backgroundColor: bgLight, color, borderColor: borderLight }}
                  className="w-12 h-12 rounded-xl border flex items-center justify-center mb-4 transition-transform group-hover:scale-105"
                >
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="text-base font-extrabold text-gray-900">{name}</h3>
                <p
                  style={{ color: textDark }}
                  className="text-[11px] font-bold uppercase tracking-wider mt-1"
                >
                  {categories}
                </p>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-3">
                  {description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2.5">
                <p className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{email}</span>
                </p>
                <Link
                  href="/report"
                  style={{ color: textDark }}
                  className="inline-flex items-center gap-1 text-xs font-bold hover:underline"
                >
                  <span>Report an issue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

