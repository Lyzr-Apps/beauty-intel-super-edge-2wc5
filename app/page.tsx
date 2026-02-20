'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { listSchedules, pauseSchedule, resumeSchedule, cronToHuman, getScheduleLogs, triggerScheduleNow } from '@/lib/scheduler'
import type { Schedule, ExecutionLog } from '@/lib/scheduler'
import { FiPlay, FiPause, FiDownload, FiClock, FiTrendingUp, FiSearch, FiShoppingBag, FiUsers, FiExternalLink, FiRefreshCw, FiChevronDown, FiChevronUp, FiCalendar, FiCheckCircle, FiAlertCircle, FiActivity, FiTarget, FiBarChart2, FiGlobe, FiPackage, FiDroplet, FiGrid, FiList, FiChevronRight } from 'react-icons/fi'

// =====================================================================
// TypeScript Interfaces
// =====================================================================

interface Creator {
  name: string
  platform: string
  follower_count: string
}

interface Trend {
  rank: number
  trend_name: string
  growth_score: number
  source_signals: string[]
  key_creators: Creator[]
  core_products: string[]
  key_ingredients: string[]
  category: string
  target_demographic: string
  strategic_insight: string
  platforms: string[]
  engagement_summary: string
}

interface IngredientSpotlight {
  ingredient: string
  mention_count: number
  associated_trends: string[]
}

interface CategoryBreakdown {
  category: string
  trend_count: number
  avg_growth_score: number
}

interface TrendReport {
  report_date: string
  report_title: string
  executive_summary: string
  total_sources_analyzed: number
  top_trends: Trend[]
  ingredient_spotlight: IngredientSpotlight[]
  category_breakdown: CategoryBreakdown[]
}

interface ExportResult {
  export_status: string
  sheet_name: string
  rows_written: number
  sheet_url: string
  export_date: string
  columns_exported: string[]
  message: string
}

// =====================================================================
// Agent IDs
// =====================================================================

const AGENT_IDS = {
  coordinator: '6998a29a6efcafc478c435f7',
  socialScanner: '6998a276fc075eb63c125f75',
  ecommerceTracker: '6998a277e93837bc5486dfe0',
  searchAnalyzer: '6998a2776efcafc478c435f1',
  sheetsExport: '6998a2ab44e76e643b8ffa98',
}

const SCHEDULE_ID = '6998a2b3399dfadeac37d220'

// =====================================================================
// Theme Variables
// =====================================================================

const THEME_VARS = {
  '--bg': '20 30% 4%',
  '--fg': '35 20% 90%',
  '--card': '20 25% 7%',
  '--card-fg': '35 20% 90%',
  '--accent': '36 60% 31%',
  '--accent-fg': '35 20% 95%',
  '--muted': '20 18% 15%',
  '--muted-fg': '35 15% 55%',
  '--border': '20 18% 16%',
  '--input': '20 20% 20%',
  '--ring': '36 60% 31%',
  '--destructive': '0 63% 31%',
  '--secondary': '20 20% 12%',
  '--secondary-fg': '35 20% 90%',
  '--chart1': '27 61% 35%',
  '--chart2': '36 60% 31%',
  '--chart3': '30 50% 40%',
  '--chart4': '20 45% 45%',
  '--chart5': '15 55% 38%',
  '--sidebar-bg': '20 28% 6%',
  '--sidebar-fg': '35 20% 90%',
  '--sidebar-border': '20 18% 12%',
} as React.CSSProperties

// =====================================================================
// Sample Data
// =====================================================================

const SAMPLE_REPORT: TrendReport = {
  report_date: '2026-02-20',
  report_title: 'BeautyPulse Daily Intelligence Report - Feb 20, 2026',
  executive_summary: 'Today\'s beauty landscape is dominated by the resurgence of **skin barrier repair** routines, with ceramide-based products seeing a 340% growth spike across TikTok and Instagram. The **cold-pressed peptide** movement continues to gain momentum on e-commerce platforms, with Sephora and Ulta both featuring dedicated landing pages. Search data reveals a sharp uptick in queries for **fermented skincare** and **probiotic beauty**, indicating a shift toward microbiome-conscious formulations. Additionally, **lip staining techniques** from Korean beauty influencers are driving unprecedented engagement, with tutorial views surpassing 45M this week alone.',
  total_sources_analyzed: 847,
  top_trends: [
    { rank: 1, trend_name: 'Skin Barrier Repair Renaissance', growth_score: 94, source_signals: ['TikTok', 'Instagram', 'Sephora', 'Google Trends'], key_creators: [{ name: 'Dr. Shereene Idriss', platform: 'YouTube', follower_count: '1.2M' }, { name: 'Hyram Yarbro', platform: 'TikTok', follower_count: '6.8M' }], core_products: ['CeraVe Moisturizing Cream', 'Dr. Jart+ Ceramidin', 'COSRX Balancium'], key_ingredients: ['Ceramides', 'Cholesterol', 'Fatty Acids'], category: 'Skincare', target_demographic: 'Gen Z & Millennials, 18-34', strategic_insight: 'Brands should emphasize barrier-repair claims and ceramide content in marketing. Consider launching barrier-focused product lines.', platforms: ['TikTok', 'Instagram', 'YouTube'], engagement_summary: '12.4M views, 890K likes, 45K saves across platforms this week' },
    { rank: 2, trend_name: 'Cold-Pressed Peptide Serums', growth_score: 89, source_signals: ['Instagram', 'Sephora', 'Ulta', 'Pinterest'], key_creators: [{ name: 'Susan Yara', platform: 'YouTube', follower_count: '1.4M' }, { name: 'Skincare by Hyram', platform: 'Instagram', follower_count: '4.5M' }], core_products: ['Drunk Elephant Protini', 'The Ordinary Multi-Peptide', 'Paula\'s Choice Peptide Booster'], key_ingredients: ['Matrixyl', 'Argireline', 'Copper Peptides'], category: 'Skincare', target_demographic: 'Millennials & Gen X, 28-45', strategic_insight: 'Cold-pressed processing claims are resonating. Highlight ingredient purity and processing methods in product storytelling.', platforms: ['Instagram', 'Pinterest', 'YouTube'], engagement_summary: '8.7M views, 620K likes, 32K saves this week' },
    { rank: 3, trend_name: 'Korean Lip Staining Techniques', growth_score: 87, source_signals: ['TikTok', 'YouTube', 'Reddit'], key_creators: [{ name: 'Pony Syndrome', platform: 'YouTube', follower_count: '5.3M' }, { name: 'Risabae', platform: 'TikTok', follower_count: '3.1M' }], core_products: ['Peripera Ink Velvet', 'Rom&nd Juicy Lasting Tint', 'Etude Dear Darling Tint'], key_ingredients: ['Plant-based pigments', 'Hyaluronic Acid', 'Vitamin E'], category: 'Makeup', target_demographic: 'Gen Z, 16-28', strategic_insight: 'K-beauty lip techniques are driving a shift from traditional lipsticks. Brands should create tutorial content and gradient lip kits.', platforms: ['TikTok', 'YouTube', 'Instagram'], engagement_summary: '45M tutorial views, 3.2M likes, 180K shares this week' },
    { rank: 4, trend_name: 'Fermented Skincare Revival', growth_score: 82, source_signals: ['Google Trends', 'Pinterest', 'Amazon'], key_creators: [{ name: 'James Welsh', platform: 'YouTube', follower_count: '1.8M' }], core_products: ['SK-II Facial Treatment Essence', 'Missha First Treatment Essence', 'Fresh Kombucha Facial Treatment'], key_ingredients: ['Galactomyces', 'Saccharomyces', 'Lactobacillus'], category: 'Skincare', target_demographic: 'Millennials, 25-40', strategic_insight: 'Fermentation technology in beauty is gaining scientific credibility. Position products with microbiome science messaging.', platforms: ['Pinterest', 'YouTube', 'Amazon'], engagement_summary: '5.2M views, 380K likes across platforms' },
    { rank: 5, trend_name: 'Probiotic Beauty Movement', growth_score: 78, source_signals: ['Google Trends', 'TikTok', 'Sephora'], key_creators: [{ name: 'Lab Muffin Beauty Science', platform: 'YouTube', follower_count: '900K' }], core_products: ['Tula Skincare Probiotic Line', 'Drunk Elephant B-Hydra', 'Biossance Squalane Probiotic'], key_ingredients: ['Lactobacillus', 'Bifida Ferment', 'Prebiotic Fibers'], category: 'Skincare', target_demographic: 'Health-conscious consumers, 25-45', strategic_insight: 'Consumers are connecting gut health to skin health. Cross-category marketing between supplements and skincare is a major opportunity.', platforms: ['TikTok', 'YouTube', 'Sephora'], engagement_summary: '3.8M views, 290K likes' },
  ],
  ingredient_spotlight: [
    { ingredient: 'Ceramides', mention_count: 342, associated_trends: ['Skin Barrier Repair Renaissance', 'Moisturizer Layering Technique'] },
    { ingredient: 'Peptides', mention_count: 287, associated_trends: ['Cold-Pressed Peptide Serums', 'Anti-Aging Innovation'] },
    { ingredient: 'Galactomyces', mention_count: 198, associated_trends: ['Fermented Skincare Revival', 'K-Beauty Essences'] },
    { ingredient: 'Hyaluronic Acid', mention_count: 456, associated_trends: ['Skin Barrier Repair Renaissance', 'Hydration Stacking', 'Korean Lip Staining Techniques'] },
    { ingredient: 'Niacinamide', mention_count: 312, associated_trends: ['Pore Minimizing Routines', 'Glass Skin Method'] },
  ],
  category_breakdown: [
    { category: 'Skincare', trend_count: 12, avg_growth_score: 81.5 },
    { category: 'Makeup', trend_count: 4, avg_growth_score: 76.2 },
    { category: 'Haircare', trend_count: 2, avg_growth_score: 68.9 },
    { category: 'Body Care', trend_count: 1, avg_growth_score: 62.4 },
    { category: 'Fragrance', trend_count: 1, avg_growth_score: 59.1 },
  ],
}

const SAMPLE_EXPORT: ExportResult = {
  export_status: 'success',
  sheet_name: 'BeautyPulse_2026-02-20',
  rows_written: 20,
  sheet_url: 'https://docs.google.com/spreadsheets/d/example',
  export_date: '2026-02-20T07:15:00Z',
  columns_exported: ['Date', 'Rank', 'Trend Name', 'Growth Score', 'Category', 'Source Signals', 'Key Creators', 'Core Products', 'Key Ingredients', 'Target Demographic', 'Strategic Insight'],
  message: 'Successfully exported 20 trends to Google Sheets.',
}

// =====================================================================
// Markdown Renderer
// =====================================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold" style={{ color: 'hsl(var(--accent))' }}>
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1" style={{ color: 'hsl(var(--fg))' }}>{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1" style={{ color: 'hsl(var(--fg))' }}>{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2" style={{ color: 'hsl(var(--fg))' }}>{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm" style={{ color: 'hsl(var(--muted-fg))' }}>{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm" style={{ color: 'hsl(var(--muted-fg))' }}>{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed" style={{ color: 'hsl(var(--muted-fg))' }}>{formatInline(line)}</p>
      })}
    </div>
  )
}

// =====================================================================
// ErrorBoundary
// =====================================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(20 30% 4%)', color: 'hsl(35 20% 90%)' }}>
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm mb-4" style={{ color: 'hsl(35 15% 55%)' }}>{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ background: 'hsl(36 60% 31%)', color: 'hsl(35 20% 95%)' }}>
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// =====================================================================
// Helper Components
// =====================================================================

function PlatformBadge({ platform }: { platform: string }) {
  const platformColors: Record<string, string> = {
    'TikTok': 'hsl(340 80% 55%)',
    'Instagram': 'hsl(330 70% 50%)',
    'YouTube': 'hsl(0 70% 50%)',
    'Pinterest': 'hsl(0 60% 45%)',
    'Reddit': 'hsl(16 100% 50%)',
    'Google': 'hsl(217 89% 61%)',
    'Google Trends': 'hsl(217 89% 61%)',
    'Sephora': 'hsl(0 0% 15%)',
    'Ulta': 'hsl(330 60% 45%)',
    'Amazon': 'hsl(36 100% 50%)',
  }
  const bg = platformColors[platform] || 'hsl(var(--muted))'

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mr-1 mb-1" style={{ background: bg, color: '#fff', opacity: 0.9 }}>
      {platform}
    </span>
  )
}

function GrowthBar({ score }: { score: number }) {
  const clampedScore = Math.min(100, Math.max(0, score))
  let barColor = 'hsl(var(--chart2))'
  if (clampedScore >= 85) barColor = 'hsl(var(--chart1))'
  else if (clampedScore >= 70) barColor = 'hsl(var(--chart2))'
  else if (clampedScore >= 50) barColor = 'hsl(var(--chart3))'
  else barColor = 'hsl(var(--chart5))'

  return (
    <div className="flex items-center gap-2 min-w-[140px]">
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'hsl(var(--muted))' }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${clampedScore}%`, background: barColor }} />
      </div>
      <span className="text-xs font-semibold tabular-nums w-8 text-right" style={{ color: barColor }}>{clampedScore}</span>
    </div>
  )
}

function StatusDot({ status }: { status: 'idle' | 'scanning' | 'complete' | 'error' }) {
  const colors: Record<string, string> = {
    idle: 'hsl(var(--muted-fg))',
    scanning: 'hsl(var(--accent))',
    complete: 'hsl(120 50% 45%)',
    error: 'hsl(var(--destructive))',
  }
  const labels: Record<string, string> = {
    idle: 'Idle',
    scanning: 'Scanning',
    complete: 'Complete',
    error: 'Error',
  }
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${status === 'scanning' ? 'animate-pulse' : ''}`} style={{ background: colors[status] }} />
      <span className="text-xs font-medium" style={{ color: colors[status] }}>{labels[status]}</span>
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="rounded-lg p-4 flex items-center gap-3" style={{ background: 'hsl(var(--secondary))', border: '1px solid hsl(var(--border))' }}>
      <div className="p-2 rounded-lg" style={{ background: 'hsl(var(--muted))' }}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium" style={{ color: 'hsl(var(--muted-fg))' }}>{label}</p>
        <p className="text-lg font-semibold" style={{ color: 'hsl(var(--fg))' }}>{value}</p>
      </div>
    </div>
  )
}

function TrendRow({ trend, isExpanded, onToggle }: { trend: Trend; isExpanded: boolean; onToggle: () => void }) {
  return (
    <div className="rounded-lg overflow-hidden mb-2 transition-all duration-200" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
      <button onClick={onToggle} className="w-full px-4 py-3 flex items-center gap-4 text-left hover:opacity-90 transition-opacity">
        <span className="text-sm font-bold w-8 text-center tabular-nums" style={{ color: 'hsl(var(--accent))' }}>#{trend.rank}</span>
        <span className="flex-1 text-sm font-medium truncate" style={{ color: 'hsl(var(--fg))' }}>{trend.trend_name}</span>
        <div className="hidden md:block"><GrowthBar score={trend.growth_score} /></div>
        <span className="hidden lg:inline-block text-xs px-2 py-1 rounded" style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--muted-fg))' }}>{trend.category}</span>
        <div className="hidden md:flex gap-0.5 flex-wrap max-w-[200px]">
          {Array.isArray(trend?.source_signals) && trend.source_signals.slice(0, 3).map((s, i) => <PlatformBadge key={i} platform={s} />)}
        </div>
        {isExpanded ? <FiChevronUp size={16} style={{ color: 'hsl(var(--muted-fg))' }} /> : <FiChevronDown size={16} style={{ color: 'hsl(var(--muted-fg))' }} />}
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 pt-1 space-y-4" style={{ borderTop: '1px solid hsl(var(--border))' }}>
          <div className="md:hidden"><GrowthBar score={trend.growth_score} /></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Key Creators */}
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: 'hsl(var(--accent))' }}>
                <FiUsers size={12} /> Key Creators
              </h5>
              <div className="space-y-1.5">
                {Array.isArray(trend?.key_creators) && trend.key_creators.map((c, i) => (
                  <div key={i} className="text-xs flex items-center gap-2" style={{ color: 'hsl(var(--muted-fg))' }}>
                    <span className="font-medium" style={{ color: 'hsl(var(--fg))' }}>{c?.name ?? 'Unknown'}</span>
                    <span className="opacity-60">{c?.platform ?? ''}</span>
                    <span className="opacity-50">{c?.follower_count ?? ''}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Core Products */}
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: 'hsl(var(--accent))' }}>
                <FiPackage size={12} /> Core Products
              </h5>
              <div className="space-y-1">
                {Array.isArray(trend?.core_products) && trend.core_products.map((p, i) => (
                  <div key={i} className="text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>{p}</div>
                ))}
              </div>
            </div>

            {/* Key Ingredients */}
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: 'hsl(var(--accent))' }}>
                <FiDroplet size={12} /> Key Ingredients
              </h5>
              <div className="flex flex-wrap gap-1">
                {Array.isArray(trend?.key_ingredients) && trend.key_ingredients.map((ing, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--fg))' }}>{ing}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Target & Platforms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-1.5" style={{ color: 'hsl(var(--accent))' }}>
                <FiTarget size={12} /> Target Demographic
              </h5>
              <p className="text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>{trend?.target_demographic ?? 'N/A'}</p>
            </div>
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-1.5" style={{ color: 'hsl(var(--accent))' }}>
                <FiGlobe size={12} /> Platforms
              </h5>
              <div className="flex flex-wrap gap-1">
                {Array.isArray(trend?.platforms) && trend.platforms.map((p, i) => <PlatformBadge key={i} platform={p} />)}
              </div>
            </div>
          </div>

          {/* Strategic Insight */}
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-1.5" style={{ color: 'hsl(var(--accent))' }}>
              <FiTarget size={12} /> Strategic Insight
            </h5>
            <p className="text-sm leading-relaxed" style={{ color: 'hsl(var(--muted-fg))' }}>{trend?.strategic_insight ?? ''}</p>
          </div>

          {/* Engagement Summary */}
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-1.5" style={{ color: 'hsl(var(--accent))' }}>
              <FiActivity size={12} /> Engagement Summary
            </h5>
            <p className="text-sm" style={{ color: 'hsl(var(--muted-fg))' }}>{trend?.engagement_summary ?? ''}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function TrendCard({ trend, onExpand }: { trend: Trend; onExpand: () => void }) {
  return (
    <div className="rounded-lg p-4 cursor-pointer hover:opacity-90 transition-all duration-200" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} onClick={onExpand}>
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: 'hsl(var(--accent))', color: 'hsl(var(--accent-fg))' }}>#{trend.rank}</span>
        <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--muted-fg))' }}>{trend.category}</span>
      </div>
      <h4 className="text-sm font-semibold mb-2 line-clamp-2" style={{ color: 'hsl(var(--fg))' }}>{trend.trend_name}</h4>
      <GrowthBar score={trend.growth_score} />
      <div className="flex flex-wrap gap-0.5 mt-2">
        {Array.isArray(trend?.source_signals) && trend.source_signals.slice(0, 3).map((s, i) => <PlatformBadge key={i} platform={s} />)}
      </div>
      <div className="mt-2 flex items-center gap-1 text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>
        <FiChevronRight size={10} /> Click to expand
      </div>
    </div>
  )
}

function IngredientCard({ ingredient }: { ingredient: IngredientSpotlight }) {
  const maxMentions = 500
  const percentage = Math.min(100, ((ingredient?.mention_count ?? 0) / maxMentions) * 100)

  return (
    <div className="rounded-lg p-4" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold flex items-center gap-1.5" style={{ color: 'hsl(var(--fg))' }}>
          <FiDroplet size={14} style={{ color: 'hsl(var(--accent))' }} />
          {ingredient?.ingredient ?? 'Unknown'}
        </h4>
        <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: 'hsl(var(--accent))', color: 'hsl(var(--accent-fg))' }}>
          {ingredient?.mention_count ?? 0} mentions
        </span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden mb-3" style={{ background: 'hsl(var(--muted))' }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percentage}%`, background: 'hsl(var(--chart2))' }} />
      </div>
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'hsl(var(--muted-fg))' }}>Associated Trends</p>
        {Array.isArray(ingredient?.associated_trends) && ingredient.associated_trends.map((t, i) => (
          <div key={i} className="text-xs flex items-center gap-1.5" style={{ color: 'hsl(var(--fg))' }}>
            <FiTrendingUp size={10} style={{ color: 'hsl(var(--accent))' }} /> {t}
          </div>
        ))}
      </div>
    </div>
  )
}

function CategoryCard({ category, maxScore, index }: { category: CategoryBreakdown; maxScore: number; index: number }) {
  const chartColors = ['hsl(var(--chart1))', 'hsl(var(--chart2))', 'hsl(var(--chart3))', 'hsl(var(--chart4))', 'hsl(var(--chart5))']
  const barColor = chartColors[index % chartColors.length]
  const barWidth = maxScore > 0 ? ((category?.avg_growth_score ?? 0) / maxScore) * 100 : 0

  return (
    <div className="rounded-lg p-4" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold" style={{ color: 'hsl(var(--fg))' }}>{category?.category ?? 'Unknown'}</h4>
        <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--muted-fg))' }}>
          {category?.trend_count ?? 0} trends
        </span>
      </div>
      <div className="mb-2">
        <div className="flex items-center justify-between text-xs mb-1">
          <span style={{ color: 'hsl(var(--muted-fg))' }}>Avg Growth</span>
          <span className="font-semibold" style={{ color: 'hsl(var(--accent))' }}>{(category?.avg_growth_score ?? 0).toFixed(1)}</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'hsl(var(--muted))' }}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${barWidth}%`, background: barColor }} />
        </div>
      </div>
    </div>
  )
}

function LoadingPulse({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'hsl(var(--accent))', borderTopColor: 'transparent' }} />
      </div>
      <p className="text-sm font-medium animate-pulse" style={{ color: 'hsl(var(--accent))' }}>{message}</p>
    </div>
  )
}

// =====================================================================
// Main Page Component
// =====================================================================

export default function Page() {
  const [report, setReport] = useState<TrendReport | null>(null)
  const [exportResult, setExportResult] = useState<ExportResult | null>(null)
  const [scanning, setScanning] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)
  const [expandedTrend, setExpandedTrend] = useState<number | null>(null)
  const [scheduleData, setScheduleData] = useState<Schedule | null>(null)
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [executionLogs, setExecutionLogs] = useState<ExecutionLog[]>([])
  const [activeTab, setActiveTab] = useState<'trends' | 'ingredients' | 'categories'>('trends')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [scanProgress, setScanProgress] = useState<string>('')
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [currentDate, setCurrentDate] = useState<string>('')

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))
  }, [])

  const displayReport = showSampleData && !report ? SAMPLE_REPORT : report
  const displayExport = showSampleData && !exportResult ? SAMPLE_EXPORT : exportResult

  const appStatus: 'idle' | 'scanning' | 'complete' | 'error' = scanning ? 'scanning' : scanError ? 'error' : displayReport ? 'complete' : 'idle'

  // ---- Schedule Management ----
  const loadSchedule = useCallback(async () => {
    setScheduleLoading(true)
    try {
      const result = await listSchedules()
      if (result.success && Array.isArray(result.schedules) && result.schedules.length > 0) {
        const schedule = result.schedules.find((s: Schedule) => s.id === SCHEDULE_ID) || result.schedules[0]
        setScheduleData(schedule)
      }
      const logsResult = await getScheduleLogs(SCHEDULE_ID, { limit: 10 })
      if (logsResult.success && Array.isArray(logsResult.executions)) {
        setExecutionLogs(logsResult.executions)
      }
    } catch (err) {
      console.error('Failed to load schedule:', err)
    } finally {
      setScheduleLoading(false)
    }
  }, [])

  useEffect(() => { loadSchedule() }, [loadSchedule])

  const handleToggleSchedule = async () => {
    if (!scheduleData) return
    setScheduleLoading(true)
    try {
      if (scheduleData.is_active) {
        await pauseSchedule(scheduleData.id)
      } else {
        await resumeSchedule(scheduleData.id)
      }
      await loadSchedule()
    } catch (err) {
      console.error('Failed to toggle schedule:', err)
    } finally {
      setScheduleLoading(false)
    }
  }

  const handleTriggerNow = async () => {
    if (!scheduleData) return
    setScheduleLoading(true)
    try {
      await triggerScheduleNow(scheduleData.id)
      await loadSchedule()
    } catch (err) {
      console.error('Failed to trigger schedule:', err)
    } finally {
      setScheduleLoading(false)
    }
  }

  // ---- Scan ----
  const handleRunScan = async () => {
    setScanning(true)
    setScanError(null)
    setReport(null)
    setExportResult(null)
    setScanProgress('Dispatching sub-agents...')
    setActiveAgentId(AGENT_IDS.coordinator)

    try {
      const result = await callAIAgent(
        'Run the daily beauty trend intelligence scan. Dispatch all sub-agents to scan social media, e-commerce, and search trends. Aggregate, deduplicate, and rank the top 20 rising beauty trends. Produce the full daily trend intelligence report.',
        AGENT_IDS.coordinator
      )

      if (result.success) {
        const parsed = parseLLMJson(result?.response?.result)
        if (parsed && parsed.top_trends) {
          setReport(parsed as TrendReport)
          setScanProgress('Scan complete!')
        } else {
          setScanError('Failed to parse trend report from agent response.')
        }
      } else {
        setScanError(result?.error || 'Scan failed. Please try again.')
      }
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unknown error occurred.')
    } finally {
      setScanning(false)
      setActiveAgentId(null)
    }
  }

  // ---- Export ----
  const handleExport = async () => {
    if (!displayReport) return
    setExporting(true)
    setExportError(null)
    setExportResult(null)
    setActiveAgentId(AGENT_IDS.sheetsExport)

    try {
      const exportMessage = `Export the following daily beauty trend intelligence report to Google Sheets. Format each trend as a row with columns: Date, Rank, Trend Name, Growth Score, Category, Source Signals, Key Creators, Core Products, Key Ingredients, Target Demographic, Strategic Insight. Here is the report data: ${JSON.stringify(displayReport)}`

      const result = await callAIAgent(exportMessage, AGENT_IDS.sheetsExport)

      if (result.success) {
        const parsed = parseLLMJson(result?.response?.result)
        if (parsed) {
          setExportResult(parsed as ExportResult)
        } else {
          setExportError('Failed to parse export response.')
        }
      } else {
        setExportError(result?.error || 'Export failed.')
      }
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setExporting(false)
      setActiveAgentId(null)
    }
  }

  const trends = Array.isArray(displayReport?.top_trends) ? displayReport.top_trends : []
  const ingredients = Array.isArray(displayReport?.ingredient_spotlight) ? displayReport.ingredient_spotlight : []
  const categories = Array.isArray(displayReport?.category_breakdown) ? displayReport.category_breakdown : []
  const maxCategoryScore = categories.length > 0 ? Math.max(...categories.map(c => c?.avg_growth_score ?? 0)) : 100

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen font-sans" >
        <div className="min-h-screen" style={{ background: 'hsl(var(--bg))', color: 'hsl(var(--fg))' }}>

          {/* ========== HEADER ========== */}
          <header className="sticky top-0 z-50 backdrop-blur-md" style={{ background: 'hsla(var(--bg), 0.9)', borderBottom: '1px solid hsl(var(--border))' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-serif font-bold tracking-tight" style={{ color: 'hsl(var(--fg))' }}>
                    BeautyPulse
                  </h1>
                  <p className="text-xs font-medium tracking-wider uppercase" style={{ color: 'hsl(var(--muted-fg))' }}>
                    Daily Beauty Trend Intelligence
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <StatusDot status={appStatus} />
                <div className="hidden sm:block text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>
                  <FiCalendar size={12} className="inline mr-1" />{currentDate}
                </div>
                {/* Sample Data Toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-xs font-medium" style={{ color: 'hsl(var(--muted-fg))' }}>Sample Data</span>
                  <div className="relative">
                    <input type="checkbox" className="sr-only" checked={showSampleData} onChange={() => setShowSampleData(!showSampleData)} />
                    <div className="w-9 h-5 rounded-full transition-colors duration-200" style={{ background: showSampleData ? 'hsl(var(--accent))' : 'hsl(var(--muted))' }} />
                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform duration-200 ${showSampleData ? 'translate-x-4' : 'translate-x-0'}`} style={{ background: 'hsl(var(--fg))' }} />
                  </div>
                </label>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">

            {/* ========== ACTION BAR ========== */}
            <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button onClick={handleRunScan} disabled={scanning} className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90" style={{ background: 'hsl(var(--accent))', color: 'hsl(var(--accent-fg))' }}>
                {scanning ? <FiRefreshCw size={16} className="animate-spin" /> : <FiPlay size={16} />}
                {scanning ? 'Scanning...' : 'Run Trend Scan'}
              </button>
              <button onClick={handleExport} disabled={exporting || !displayReport} className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90" style={{ background: 'hsl(var(--secondary))', color: 'hsl(var(--secondary-fg))', border: '1px solid hsl(var(--border))' }}>
                {exporting ? <FiRefreshCw size={16} className="animate-spin" /> : <FiDownload size={16} />}
                {exporting ? 'Exporting...' : 'Export to Sheets'}
              </button>
              {scanProgress && scanning && (
                <span className="text-xs font-medium animate-pulse" style={{ color: 'hsl(var(--accent))' }}>{scanProgress}</span>
              )}
              {scanError && (
                <div className="flex items-center gap-2 text-sm" style={{ color: 'hsl(var(--destructive))' }}>
                  <FiAlertCircle size={14} /> {scanError}
                </div>
              )}
              {exportError && (
                <div className="flex items-center gap-2 text-sm" style={{ color: 'hsl(var(--destructive))' }}>
                  <FiAlertCircle size={14} /> {exportError}
                </div>
              )}
            </section>

            {/* ========== SCANNING STATE ========== */}
            {scanning && <LoadingPulse message={scanProgress || 'Analyzing beauty trends across platforms...'} />}

            {/* ========== EMPTY STATE ========== */}
            {!scanning && !displayReport && (
              <section className="rounded-lg p-12 text-center" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
                <FiTrendingUp size={48} className="mx-auto mb-4" style={{ color: 'hsl(var(--muted-fg))', opacity: 0.5 }} />
                <h3 className="text-lg font-semibold mb-2" style={{ color: 'hsl(var(--fg))' }}>No Trend Data Yet</h3>
                <p className="text-sm max-w-md mx-auto mb-6" style={{ color: 'hsl(var(--muted-fg))' }}>
                  Click "Run Trend Scan" to dispatch AI agents across social media, e-commerce, and search platforms. The coordinator will aggregate and rank the top 20 rising beauty trends.
                </p>
                <p className="text-xs" style={{ color: 'hsl(var(--muted-fg))', opacity: 0.7 }}>
                  Or toggle "Sample Data" to preview the dashboard with example data.
                </p>
              </section>
            )}

            {/* ========== EXECUTIVE SUMMARY ========== */}
            {displayReport && (
              <section className="rounded-lg p-6" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-lg font-serif font-bold mb-1" style={{ color: 'hsl(var(--fg))' }}>
                      {displayReport?.report_title ?? 'Trend Intelligence Report'}
                    </h2>
                    <p className="text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>
                      Report Date: {displayReport?.report_date ?? 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="mb-4">
                  {renderMarkdown(displayReport?.executive_summary ?? '')}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <StatCard icon={<FiSearch size={16} style={{ color: 'hsl(var(--accent))' }} />} label="Sources Analyzed" value={displayReport?.total_sources_analyzed ?? 0} />
                  <StatCard icon={<FiTrendingUp size={16} style={{ color: 'hsl(var(--accent))' }} />} label="Total Trends" value={trends.length} />
                  <StatCard icon={<FiDroplet size={16} style={{ color: 'hsl(var(--accent))' }} />} label="Ingredients Tracked" value={ingredients.length} />
                  <StatCard icon={<FiBarChart2 size={16} style={{ color: 'hsl(var(--accent))' }} />} label="Categories" value={categories.length} />
                </div>
              </section>
            )}

            {/* ========== EXPORT STATUS ========== */}
            {displayExport && (
              <section className="rounded-lg p-4" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
                <div className="flex items-center gap-3 mb-3">
                  {displayExport?.export_status === 'success'
                    ? <FiCheckCircle size={18} style={{ color: 'hsl(120 50% 45%)' }} />
                    : <FiAlertCircle size={18} style={{ color: 'hsl(var(--destructive))' }} />}
                  <h3 className="text-sm font-semibold" style={{ color: 'hsl(var(--fg))' }}>Export Status</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                  <div>
                    <p className="text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>Sheet Name</p>
                    <p className="text-sm font-medium" style={{ color: 'hsl(var(--fg))' }}>{displayExport?.sheet_name ?? 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>Rows Written</p>
                    <p className="text-sm font-medium" style={{ color: 'hsl(var(--fg))' }}>{displayExport?.rows_written ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>Export Date</p>
                    <p className="text-sm font-medium" style={{ color: 'hsl(var(--fg))' }}>{displayExport?.export_date ?? 'N/A'}</p>
                  </div>
                </div>
                {displayExport?.sheet_url && (
                  <a href={displayExport.sheet_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-80" style={{ color: 'hsl(var(--accent))' }}>
                    <FiExternalLink size={14} /> Open Google Sheet
                  </a>
                )}
                {Array.isArray(displayExport?.columns_exported) && displayExport.columns_exported.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-fg))' }}>Columns Exported</p>
                    <div className="flex flex-wrap gap-1">
                      {displayExport.columns_exported.map((col, i) => (
                        <span key={i} className="text-xs px-2 py-0.5 rounded" style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--muted-fg))' }}>{col}</span>
                      ))}
                    </div>
                  </div>
                )}
                {displayExport?.message && (
                  <p className="text-xs mt-2" style={{ color: 'hsl(var(--muted-fg))' }}>{displayExport.message}</p>
                )}
              </section>
            )}

            {/* ========== TABS ========== */}
            {displayReport && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-1 rounded-lg p-1" style={{ background: 'hsl(var(--secondary))' }}>
                    {[
                      { key: 'trends' as const, label: 'Top Trends', icon: <FiTrendingUp size={14} /> },
                      { key: 'ingredients' as const, label: 'Ingredients', icon: <FiDroplet size={14} /> },
                      { key: 'categories' as const, label: 'Categories', icon: <FiBarChart2 size={14} /> },
                    ].map((tab) => (
                      <button key={tab.key} onClick={() => setActiveTab(tab.key)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200" style={{ background: activeTab === tab.key ? 'hsl(var(--accent))' : 'transparent', color: activeTab === tab.key ? 'hsl(var(--accent-fg))' : 'hsl(var(--muted-fg))' }}>
                        {tab.icon} {tab.label}
                      </button>
                    ))}
                  </div>
                  {activeTab === 'trends' && (
                    <div className="hidden sm:flex gap-1 rounded-lg p-1" style={{ background: 'hsl(var(--secondary))' }}>
                      <button onClick={() => setViewMode('list')} className="p-1.5 rounded-md transition-all" style={{ background: viewMode === 'list' ? 'hsl(var(--accent))' : 'transparent', color: viewMode === 'list' ? 'hsl(var(--accent-fg))' : 'hsl(var(--muted-fg))' }}>
                        <FiList size={14} />
                      </button>
                      <button onClick={() => setViewMode('grid')} className="p-1.5 rounded-md transition-all" style={{ background: viewMode === 'grid' ? 'hsl(var(--accent))' : 'transparent', color: viewMode === 'grid' ? 'hsl(var(--accent-fg))' : 'hsl(var(--muted-fg))' }}>
                        <FiGrid size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* ---- TRENDS TAB ---- */}
                {activeTab === 'trends' && (
                  <div>
                    {viewMode === 'list' ? (
                      <div className="space-y-0">
                        {/* List Header */}
                        <div className="hidden md:flex items-center gap-4 px-4 py-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'hsl(var(--muted-fg))' }}>
                          <span className="w-8 text-center">Rank</span>
                          <span className="flex-1">Trend Name</span>
                          <span className="min-w-[140px]">Growth Score</span>
                          <span className="hidden lg:inline-block w-20">Category</span>
                          <span className="hidden md:inline-block w-[200px]">Signals</span>
                          <span className="w-5" />
                        </div>
                        {trends.map((trend) => (
                          <TrendRow key={trend?.rank ?? Math.random()} trend={trend} isExpanded={expandedTrend === trend?.rank} onToggle={() => setExpandedTrend(expandedTrend === trend?.rank ? null : trend?.rank)} />
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                        {trends.map((trend) => (
                          <TrendCard key={trend?.rank ?? Math.random()} trend={trend} onExpand={() => { setViewMode('list'); setExpandedTrend(trend?.rank) }} />
                        ))}
                      </div>
                    )}
                    {trends.length === 0 && (
                      <div className="text-center py-12 text-sm" style={{ color: 'hsl(var(--muted-fg))' }}>No trends available.</div>
                    )}
                  </div>
                )}

                {/* ---- INGREDIENTS TAB ---- */}
                {activeTab === 'ingredients' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {ingredients.map((ing, i) => (
                      <IngredientCard key={i} ingredient={ing} />
                    ))}
                    {ingredients.length === 0 && (
                      <div className="col-span-full text-center py-12 text-sm" style={{ color: 'hsl(var(--muted-fg))' }}>No ingredient data available.</div>
                    )}
                  </div>
                )}

                {/* ---- CATEGORIES TAB ---- */}
                {activeTab === 'categories' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categories.map((cat, i) => (
                      <CategoryCard key={i} category={cat} maxScore={maxCategoryScore} index={i} />
                    ))}
                    {categories.length === 0 && (
                      <div className="col-span-full text-center py-12 text-sm" style={{ color: 'hsl(var(--muted-fg))' }}>No category data available.</div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* ========== SCHEDULE MANAGEMENT ========== */}
            <section className="rounded-lg p-6" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-serif font-semibold flex items-center gap-2" style={{ color: 'hsl(var(--fg))' }}>
                  <FiClock size={18} style={{ color: 'hsl(var(--accent))' }} /> Schedule Management
                </h3>
                <button onClick={loadSchedule} disabled={scheduleLoading} className="p-1.5 rounded-md transition-opacity hover:opacity-70 disabled:opacity-40" style={{ color: 'hsl(var(--muted-fg))' }}>
                  <FiRefreshCw size={14} className={scheduleLoading ? 'animate-spin' : ''} />
                </button>
              </div>

              {scheduleLoading && !scheduleData && <LoadingPulse message="Loading schedule..." />}

              {scheduleData && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Status */}
                    <div className="rounded-lg p-3" style={{ background: 'hsl(var(--secondary))', border: '1px solid hsl(var(--border))' }}>
                      <p className="text-xs mb-1" style={{ color: 'hsl(var(--muted-fg))' }}>Status</p>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: scheduleData.is_active ? 'hsl(120 50% 45%)' : 'hsl(var(--destructive))' }} />
                        <span className="text-sm font-semibold" style={{ color: 'hsl(var(--fg))' }}>
                          {scheduleData.is_active ? 'Active' : 'Paused'}
                        </span>
                      </div>
                    </div>

                    {/* Schedule */}
                    <div className="rounded-lg p-3" style={{ background: 'hsl(var(--secondary))', border: '1px solid hsl(var(--border))' }}>
                      <p className="text-xs mb-1" style={{ color: 'hsl(var(--muted-fg))' }}>Frequency</p>
                      <p className="text-sm font-semibold" style={{ color: 'hsl(var(--fg))' }}>
                        {scheduleData?.cron_expression ? cronToHuman(scheduleData.cron_expression) : 'Not set'}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-fg))' }}>{scheduleData?.timezone ?? ''}</p>
                    </div>

                    {/* Next Run */}
                    <div className="rounded-lg p-3" style={{ background: 'hsl(var(--secondary))', border: '1px solid hsl(var(--border))' }}>
                      <p className="text-xs mb-1" style={{ color: 'hsl(var(--muted-fg))' }}>Next Run</p>
                      <p className="text-sm font-semibold" style={{ color: 'hsl(var(--fg))' }}>
                        {scheduleData?.next_run_time ? new Date(scheduleData.next_run_time).toLocaleString() : 'N/A'}
                      </p>
                    </div>

                    {/* Last Run */}
                    <div className="rounded-lg p-3" style={{ background: 'hsl(var(--secondary))', border: '1px solid hsl(var(--border))' }}>
                      <p className="text-xs mb-1" style={{ color: 'hsl(var(--muted-fg))' }}>Last Run</p>
                      <p className="text-sm font-semibold" style={{ color: 'hsl(var(--fg))' }}>
                        {scheduleData?.last_run_at ? new Date(scheduleData.last_run_at).toLocaleString() : 'Never'}
                      </p>
                      {scheduleData?.last_run_success !== null && scheduleData?.last_run_success !== undefined && (
                        <div className="flex items-center gap-1 mt-0.5">
                          {scheduleData.last_run_success
                            ? <FiCheckCircle size={10} style={{ color: 'hsl(120 50% 45%)' }} />
                            : <FiAlertCircle size={10} style={{ color: 'hsl(var(--destructive))' }} />}
                          <span className="text-xs" style={{ color: 'hsl(var(--muted-fg))' }}>
                            {scheduleData.last_run_success ? 'Success' : 'Failed'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button onClick={handleToggleSchedule} disabled={scheduleLoading} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 disabled:opacity-50 hover:opacity-90" style={{ background: scheduleData.is_active ? 'hsl(var(--destructive))' : 'hsl(120 50% 35%)', color: '#fff' }}>
                      {scheduleData.is_active ? <><FiPause size={12} /> Pause Schedule</> : <><FiPlay size={12} /> Resume Schedule</>}
                    </button>
                    <button onClick={handleTriggerNow} disabled={scheduleLoading} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 disabled:opacity-50 hover:opacity-90" style={{ background: 'hsl(var(--secondary))', color: 'hsl(var(--secondary-fg))', border: '1px solid hsl(var(--border))' }}>
                      <FiPlay size={12} /> Trigger Now
                    </button>
                  </div>

                  {/* Execution Logs */}
                  {executionLogs.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'hsl(var(--muted-fg))' }}>Recent Executions</h4>
                      <div className="space-y-1 max-h-48 overflow-y-auto">
                        {executionLogs.map((log, i) => (
                          <div key={log?.id ?? i} className="flex items-center gap-3 px-3 py-2 rounded-md text-xs" style={{ background: 'hsl(var(--secondary))' }}>
                            {log?.success
                              ? <FiCheckCircle size={12} style={{ color: 'hsl(120 50% 45%)' }} />
                              : <FiAlertCircle size={12} style={{ color: 'hsl(var(--destructive))' }} />}
                            <span className="flex-1 font-medium" style={{ color: 'hsl(var(--fg))' }}>
                              {log?.executed_at ? new Date(log.executed_at).toLocaleString() : 'Unknown time'}
                            </span>
                            <span style={{ color: 'hsl(var(--muted-fg))' }}>
                              Attempt {log?.attempt ?? '?'}/{log?.max_attempts ?? '?'}
                            </span>
                            <span className="font-mono" style={{ color: log?.success ? 'hsl(120 50% 45%)' : 'hsl(var(--destructive))' }}>
                              {log?.response_status ?? '--'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!scheduleLoading && !scheduleData && (
                <p className="text-sm" style={{ color: 'hsl(var(--muted-fg))' }}>
                  No schedule data found. The daily scan is configured to run at 7:00 AM ET.
                </p>
              )}
            </section>

            {/* ========== AGENT INFO ========== */}
            <section className="rounded-lg p-4" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'hsl(var(--muted-fg))' }}>
                Agents Powering This Dashboard
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {[
                  { id: AGENT_IDS.coordinator, name: 'Trend Intelligence Coordinator', desc: 'Orchestrates sub-agents and produces final report', icon: <FiTarget size={14} /> },
                  { id: AGENT_IDS.socialScanner, name: 'Social Trend Scanner', desc: 'Scans TikTok, Instagram, YouTube, Pinterest, Reddit', icon: <FiUsers size={14} /> },
                  { id: AGENT_IDS.ecommerceTracker, name: 'E-Commerce Trend Tracker', desc: 'Monitors Sephora, Ulta, Amazon product trends', icon: <FiShoppingBag size={14} /> },
                  { id: AGENT_IDS.searchAnalyzer, name: 'Search Trend Analyzer', desc: 'Analyzes Google Trends and search data', icon: <FiSearch size={14} /> },
                  { id: AGENT_IDS.sheetsExport, name: 'Google Sheets Export', desc: 'Exports trend data to spreadsheets', icon: <FiDownload size={14} /> },
                ].map((agent) => (
                  <div key={agent.id} className="rounded-md p-3 flex items-start gap-2" style={{ background: 'hsl(var(--secondary))', border: activeAgentId === agent.id ? '1px solid hsl(var(--accent))' : '1px solid hsl(var(--border))' }}>
                    <div className="mt-0.5" style={{ color: activeAgentId === agent.id ? 'hsl(var(--accent))' : 'hsl(var(--muted-fg))' }}>
                      {activeAgentId === agent.id ? <FiRefreshCw size={14} className="animate-spin" /> : agent.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate" style={{ color: activeAgentId === agent.id ? 'hsl(var(--accent))' : 'hsl(var(--fg))' }}>{agent.name}</p>
                      <p className="text-xs truncate" style={{ color: 'hsl(var(--muted-fg))' }}>{agent.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
