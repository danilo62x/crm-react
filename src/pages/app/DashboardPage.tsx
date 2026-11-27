import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useCrmStore } from '@/stores/crm'
import { REVENUE_SERIES, ACTIVITY_SERIES, SALES_RANKING } from '@/data/mock'
import { computeMetrics, pendingTasks, funnelByStage, isToday, contactName } from '@/data/query'
import { formatCurrency, formatCompact, fromNow } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import ApexChart from '@/components/ui/ApexChart'
import Avatar from '@/components/ui/Avatar'
import StagePill from '@/components/crm/StagePill'
import IconBase from '@/components/ui/IconBase'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const deals = useCrmStore((s) => s.deals)
  const activities = useCrmStore((s) => s.activities)
  const contacts = useCrmStore((s) => s.contacts)

  const m = computeMetrics(deals, activities)
  const funnel = funnelByStage(deals)
  const recentDeals = [...deals].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 5)
  const todayTasks = activities.filter((a) => isToday(a.date) && a.status === 'open').slice(0, 5)

  const revenueOptions: ApexOptions = {
    chart: { stacked: false },
    xaxis: { categories: REVENUE_SERIES.categories },
    yaxis: { labels: { formatter: (v) => formatCompact(v, lang) } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#12b76a', '#465fff'],
  }

  const funnelOptions: ApexOptions = {
    chart: { type: 'bar' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, distributed: true, barHeight: '60%' } },
    xaxis: { categories: funnel.map((f) => t(`stages.${f.stage.nameKey}`)) },
    colors: funnel.map((f) => f.stage.color),
    legend: { show: false },
    dataLabels: { enabled: true },
  }

  const activityOptions: ApexOptions = {
    chart: { type: 'bar', stacked: true },
    plotOptions: { bar: { columnWidth: '45%', borderRadius: 3 } },
    xaxis: { categories: ACTIVITY_SERIES.categories },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#0ba5ec', '#f79009'],
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t('dashboard.kpis.pipeline')} value={formatCurrency(m.pipelineValue, lang)} icon="dollar" accent="brand" trend="up" trendValue="12%" />
        <StatsCard title={t('dashboard.kpis.openDeals')} value={m.openDeals} icon="layers" accent="info" trend="up" trendValue="5%" />
        <StatsCard title={t('dashboard.kpis.conversion')} value={`${m.conversionRate}%`} icon="trending-up" accent="success" trend="up" trendValue="3%" />
        <StatsCard title={t('dashboard.kpis.tasks')} value={pendingTasks(activities)} icon="check-circle" accent="warning" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.revenueTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={300}
              series={[
                { name: t('dashboard.revenueLegend.closed'), data: REVENUE_SERIES.closed },
                { name: t('dashboard.revenueLegend.forecast'), data: REVENUE_SERIES.forecast },
              ]}
              options={revenueOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.funnelTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="bar" height={300} series={[{ name: t('appNav.deals'), data: funnel.map((f) => f.count) }]} options={funnelOptions} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.activityTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="bar"
              height={280}
              series={[
                { name: t('activities.types.call'), data: ACTIVITY_SERIES.calls },
                { name: t('activities.types.email'), data: ACTIVITY_SERIES.emails },
                { name: t('activities.types.meeting'), data: ACTIVITY_SERIES.meetings },
              ]}
              options={activityOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.rankingTitle')}</h3>
          <ul className="mt-4 space-y-4">
            {SALES_RANKING.map((rep, i) => (
              <li key={rep.name} className="flex items-center gap-3">
                <span className="text-sm font-bold text-muted">{i + 1}</span>
                <Avatar src={rep.avatar} name={rep.name} size="sm" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-heading">{rep.name}</p>
                  <p className="text-xs text-muted">{t('dashboard.dealsWon', { count: rep.deals })}</p>
                </div>
                <span className="text-sm font-semibold text-brand-600 dark:text-brand-400">{formatCompact(rep.revenue, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.recentDeals')}</h3>
            <Link to="/app/negocios" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="pb-2 pr-4 font-medium">{t('deals.columns.title')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('deals.columns.stage')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('deals.columns.contact')}</th>
                  <th className="pb-2 text-right font-medium">{t('deals.columns.value')}</th>
                </tr>
              </thead>
              <tbody>
                {recentDeals.map((d) => (
                  <tr key={d.id} className="border-b border-themed last:border-0">
                    <td className="py-3 pr-4 font-medium text-heading">{d.title}</td>
                    <td className="py-3 pr-4"><StagePill stage={d.stage} size="sm" /></td>
                    <td className="py-3 pr-4 text-muted">{contactName(contacts, d.contactId)}</td>
                    <td className="py-3 text-right font-semibold text-heading">{formatCurrency(d.value, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.todayTasks')}</h3>
            <Link to="/app/atividades" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          {todayTasks.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noTasks')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {todayTasks.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name={a.type === 'call' ? 'phone' : a.type === 'email' ? 'mail' : a.type === 'meeting' ? 'users' : 'check-circle'} size={15} />
                  </span>
                  <p className="flex-1 text-sm text-body">{a.title}</p>
                  <span className="text-xs text-muted">{fromNow(a.date, lang)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
