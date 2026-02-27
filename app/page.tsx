'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { MONTHS } from '@/lib/constants'
import { buildEmptyPL, runAnalysis } from '@/lib/analysis'
import { savePLData, loadPLData, saveHeadcount, loadHeadcount } from '@/lib/database'
import type { PLData, HeadcountData, AnalysisResult } from '@/lib/analysis'
import Header from '@/components/Header'
import type { SaveStatus } from '@/components/Header'
import TabBar from '@/components/TabBar'
import MonthSelector from '@/components/MonthSelector'
import DataInput from '@/components/DataInput'
import SummaryTable from '@/components/SummaryTable'
import Dashboard from '@/components/Dashboard'
import Scorecard from '@/components/Scorecard'
import BreakEven from '@/components/BreakEven'
import LocationDetail from '@/components/LocationDetail'

function getSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

const AUTO_SAVE_DELAY = 5000

export default function HomePage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [dirty, setDirty] = useState(false)
  const [year, setYear] = useState(2025)
  const [tab, setTab] = useState('input')
  const [selectedMonths, setSelectedMonths] = useState<string[]>([...MONTHS])
  const [plData, setPlData] = useState<PLData>(buildEmptyPL())
  const [headcount, setHeadcount] = useState<HeadcountData>({})
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [toast, setToast] = useState('')

  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null)
  const isLoadingData = useRef(false)

  // Auth check
  useEffect(() => {
    const supabase = getSupabase()
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser(data.user)
      else window.location.href = '/login'
      setLoading(false)
    })
  }, [])

  // Load data when year changes
  useEffect(() => {
    if (!user) return
    isLoadingData.current = true
    async function load() {
      const [pl, hc] = await Promise.all([
        loadPLData(user.id, year),
        loadHeadcount(user.id, year),
      ])
      if (pl) setPlData(pl)
      else setPlData(buildEmptyPL())
      if (hc) setHeadcount(hc)
      else setHeadcount({})
      setDirty(false)
      setSaveStatus('idle')
      setTimeout(() => { isLoadingData.current = false }, 500)
    }
    load()
  }, [user, year])

  // Recompute analysis
  useEffect(() => {
    if (selectedMonths.length === 0) { setAnalysis(null); return }
    const result = runAnalysis(plData, headcount, selectedMonths)
    setAnalysis(result)
  }, [plData, headcount, selectedMonths])

  // Save handler
  const doSave = useCallback(async () => {
    if (!user) return
    setSaveStatus('saving')
    const [ok1, ok2] = await Promise.all([
      savePLData(user.id, year, plData),
      saveHeadcount(user.id, year, headcount),
    ])
    if (ok1 && ok2) {
      setSaveStatus('saved')
      setDirty(false)
      setTimeout(() => setSaveStatus('idle'), 3000)
    } else {
      setSaveStatus('error')
      setToast('Save failed — please try again.')
      setTimeout(() => { setToast(''); setSaveStatus('idle') }, 5000)
    }
  }, [user, year, plData, headcount])

  const handleSetPlData = useCallback((newData: PLData) => {
    setPlData(newData)
    if (!isLoadingData.current) {
      setDirty(true)
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current)
      autoSaveTimerRef.current = setTimeout(() => { doSave() }, AUTO_SAVE_DELAY)
    }
  }, [doSave])

  const handleSetHeadcount = useCallback((newHC: HeadcountData) => {
    setHeadcount(newHC)
    if (!isLoadingData.current) {
      setDirty(true)
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current)
      autoSaveTimerRef.current = setTimeout(() => { doSave() }, AUTO_SAVE_DELAY)
    }
  }, [doSave])

  function handleSave() {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current)
    doSave()
  }

  useEffect(() => {
    return () => { if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current) }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-lg">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        email={user?.email || ''}
        year={year}
        setYear={setYear}
        saveStatus={saveStatus}
        onSave={handleSave}
        dirty={dirty}
      />
      <TabBar active={tab} setActive={setTab} />

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-20 sm:pb-6">
        {tab !== 'input' && (
          <MonthSelector selected={selectedMonths} setSelected={setSelectedMonths} />
        )}

        {tab === 'input' && (
          <DataInput plData={plData} setPlData={handleSetPlData} headcount={headcount} setHeadcount={handleSetHeadcount} />
        )}
        {tab === 'summary' && <SummaryTable analysis={analysis} />}
        {tab === 'dashboard' && <Dashboard analysis={analysis} />}
        {tab === 'scorecard' && <Scorecard analysis={analysis} />}
        {tab === 'breakeven' && <BreakEven analysis={analysis} />}
        {tab === 'detail' && (
          <LocationDetail plData={plData} headcount={headcount} analysis={analysis} selectedMonths={selectedMonths} />
        )}
      </main>

      {toast && (
        <div className={`fixed bottom-20 sm:bottom-6 right-4 sm:right-6 px-4 py-2 rounded-lg shadow-lg text-sm font-medium transition-all z-50 ${
          toast.includes('failed') ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
        }`}>
          {toast}
        </div>
      )}
    </div>
  )
}
