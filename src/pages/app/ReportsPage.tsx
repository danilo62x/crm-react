import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCrmStore } from '@/stores/crm'
import { REVENUE_SERIES, SALES_RANKING } from '@/data/mock'
import { funnelByStage } from '@/data/query'
import { formatCompact, formatCurrency } from '@/lib/format'
import { OWNERS } from '@/data/stages'
import PageHeader from '@/components/app/PageHeader'
import ApexChart from '@/components/ui/ApexChart'

export default function ReportsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('reports.title'))
  const lang = i18n.language
  const deals = useCrmStore((s) => s.deals)

  const [period, setPeriod] = useState('6m')
  const [owner, setOwner] = useState('')

  const scoped = useMemo(() => (owner ? deals.filter((d) => d.owner === owner) : deals), [deals, owner])
  const funnel = funnelByStage(scoped)
  const months = period === '3m' ? 3 : 6

  const conversionOptions: ApexOptions = {
    chart: { type: 'bar' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, distributed: true, barHeight: '55%' } },
    xaxis: { categories: funnel.map((f) => t(`stages.${f.stage.nameKey}`)) },
    colors: funnel.map((f) => f.stage.color),
    legend: { show: false },
    dataLabels: { enabled: true, formatter: (v) => `${v}` },
  }

  const revenueOptions: ApexOptions = {
    chart: { type: 'bar' },
    plotOptions: { bar: { columnWidth: '45%', borderRadius: 4 } },
    xaxis: { categories: REVENUE_SERIES.categories.slice(-months) },
    yaxis: { labels: { formatter: (v) => formatCompact(v, lang) } },
    colors: ['#465fff'],
  }

  const repOptions: ApexOptions = {
    chart: { type: 'bar' },
    plotOptions: { bar: { columnWidth: '45%', borderRadius: 4, distributed: true } },
    xaxis: { categories: SALES_RANKING.map((r) => r.name.split(' ')[0]) },
    yaxis: { labels: { formatter: (v) => formatCompact(v, lang) } },
    colors: ['#465fff', '#12b76a', '#f79009', '#0ba5ec'],
    legend: { show: false },
  }

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader title={t('reports.title')} subtitle={t('reports.subtitle')} />

      <div className="mb-5 flex flex-wrap gap-3">
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className={selectCls}>
          <option value="3m">{t('reports.periods.3m')}</option>
          <option value="6m">{t('reports.periods.6m')}</option>
        </select>
        <select value={owner} onChange={(e) => setOwner(e.target.value)} className={selectCls}>
          <option value="">{t('reports.allReps')}</option>
          {OWNERS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('reports.conversionTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="bar" height={300} series={[{ name: t('appNav.deals'), data: funnel.map((f) => f.count) }]} options={conversionOptions} />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('reports.revenueTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="bar" height={300} series={[{ name: t('reports.revenueTitle'), data: REVENUE_SERIES.closed.slice(-months) }]} options={revenueOptions} />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('reports.repTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="bar" height={300} series={[{ name: t('reports.repTitle'), data: SALES_RANKING.map((r) => r.revenue) }]} options={repOptions} />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="pb-2 pr-4 font-medium">{t('reports.repColumns.name')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('reports.repColumns.deals')}</th>
                  <th className="pb-2 text-right font-medium">{t('reports.repColumns.revenue')}</th>
                </tr>
              </thead>
              <tbody>
                {SALES_RANKING.map((r) => (
                  <tr key={r.name} className="border-b border-themed last:border-0">
                    <td className="py-3 pr-4 font-medium text-heading">{r.name}</td>
                    <td className="py-3 pr-4 text-muted">{r.deals}</td>
                    <td className="py-3 text-right font-semibold text-heading">{formatCurrency(r.revenue, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
