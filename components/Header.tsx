'use client'
import { createBrowserClient } from '@supabase/ssr'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

type Props = {
  email: string
  year: number
  setYear: (y: number) => void
  saveStatus: SaveStatus
  onSave: () => void
  dirty: boolean
}

function statusBadge(s: SaveStatus) {
  if (s === 'saving') return <span className="text-yellow-300 text-xs animate-pulse">Saving...</span>
  if (s === 'saved') return <span className="text-green-300 text-xs">Saved</span>
  if (s === 'error') return <span className="text-red-300 text-xs">Save failed</span>
  return null
}

export default function Header({ email, year, setYear, saveStatus, onSave, dirty }: Props) {
  function handleLogout() {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    supabase.auth.signOut().then(() => { window.location.href = '/login' })
  }

  return (
    <header className="bg-blue-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap">TriStar PT</h1>
          <span className="text-blue-200 text-xs sm:text-sm hidden sm:inline">P&L Analyzer</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <select value={year} onChange={e => setYear(Number(e.target.value))}
            className="bg-blue-800 text-white border border-blue-600 rounded px-2 py-1.5 text-sm min-h-[36px]">
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <div className="flex items-center gap-1.5">
            <button onClick={onSave} disabled={saveStatus === 'saving'}
              className={`px-3 py-1.5 rounded text-sm font-medium transition active:scale-95 min-h-[36px] ${
                dirty ? 'bg-green-500 hover:bg-green-600 text-white ring-2 ring-green-300' : 'bg-green-600 hover:bg-green-700 text-white'
              } disabled:opacity-50`}>
              {saveStatus === 'saving' ? 'Saving...' : dirty ? 'Save *' : 'Save'}
            </button>
            <span className="hidden sm:inline">{statusBadge(saveStatus)}</span>
          </div>
          <span className="text-blue-200 text-xs hidden lg:inline truncate max-w-[140px]">{email}</span>
          <button onClick={handleLogout}
            className="text-blue-200 hover:text-white text-xs sm:text-sm underline whitespace-nowrap">
            Logout
          </button>
        </div>
      </div>
      {saveStatus !== 'idle' && (
        <div className="sm:hidden bg-blue-800 px-3 py-1 text-center">{statusBadge(saveStatus)}</div>
      )}
    </header>
  )
}
