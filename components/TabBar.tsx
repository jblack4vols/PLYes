'use client'

const TABS = [
  { id: 'input', label: 'Data Input', icon: '📊' },
  { id: 'summary', label: 'Summary', icon: '📋' },
  { id: 'dashboard', label: 'Dashboard', icon: '📈' },
  { id: 'scorecard', label: 'Scorecard', icon: '🏆' },
  { id: 'breakeven', label: 'Break-Even', icon: '⚖️' },
  { id: 'detail', label: 'Location', icon: '📍' },
]

type Props = { active: string; setActive: (t: string) => void }

export default function TabBar({ active, setActive }: Props) {
  return (
    <>
      {/* Desktop: top tabs */}
      <div className="hidden sm:block border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex gap-0 overflow-x-auto no-scrollbar">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setActive(t.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition ${
                  active === t.id
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}>
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile: bottom tab bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-bottom">
        <nav className="grid grid-cols-6 gap-0">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActive(t.id)}
              className={`flex flex-col items-center py-2 px-1 text-[10px] font-medium transition ${
                active === t.id ? 'text-blue-700' : 'text-gray-400'
              }`}>
              <span className="text-base mb-0.5">{t.icon}</span>
              <span className="truncate w-full text-center">{t.label.split(' ')[0]}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  )
}
