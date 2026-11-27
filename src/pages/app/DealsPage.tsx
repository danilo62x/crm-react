import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCrmStore } from '@/stores/crm'
import { useUiStore } from '@/stores/ui'
import { filterDeals, companyName, contactName } from '@/data/query'
import { STAGES, OWNERS, getStage } from '@/data/stages'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Deal, StageId } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import StagePill from '@/components/crm/StagePill'
import IconBase from '@/components/ui/IconBase'

export default function DealsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('deals.title'))
  const deals = useCrmStore((s) => s.deals)
  const contacts = useCrmStore((s) => s.contacts)
  const companies = useCrmStore((s) => s.companies)
  const moveDealStage = useCrmStore((s) => s.moveDealStage)
  const notify = useUiStore((s) => s.notifySuccess)

  const [stageFilter, setStageFilter] = useState('')
  const [ownerFilter, setOwnerFilter] = useState('')
  const [selected, setSelected] = useState<Deal | null>(null)

  const rows = useMemo(() => filterDeals(deals, { stage: stageFilter, owner: ownerFilter }), [deals, stageFilter, ownerFilter])

  const columns = useMemo<ColumnDef<Deal, any>[]>(
    () => [
      {
        accessorKey: 'title',
        header: t('deals.columns.title'),
        cell: ({ row }) => (
          <button type="button" onClick={() => setSelected(row.original)} className="text-left font-medium text-heading hover:text-brand-600">
            {row.original.title}
          </button>
        ),
      },
      { id: 'company', header: t('deals.columns.company'), cell: ({ row }) => companyName(companies, row.original.companyId) },
      { accessorKey: 'stage', header: t('deals.columns.stage'), cell: ({ row }) => <StagePill stage={row.original.stage} size="sm" /> },
      { accessorKey: 'owner', header: t('deals.columns.owner') },
      {
        accessorKey: 'value',
        header: t('deals.columns.value'),
        cell: ({ row }) => <span className="font-semibold text-heading">{formatCurrency(row.original.value, i18n.language)}</span>,
      },
      { accessorKey: 'probability', header: t('deals.columns.probability'), cell: ({ row }) => `${row.original.probability}%` },
    ],
    [t, i18n.language, companies]
  )

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader title={t('deals.title')} subtitle={t('deals.subtitle')} />

      <div className="mb-4 flex flex-wrap gap-3">
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className={selectCls}>
          <option value="">{t('deals.filters.allStages')}</option>
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>{t(`stages.${s.nameKey}`)}</option>
          ))}
        </select>
        <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className={selectCls}>
          <option value="">{t('deals.filters.allOwners')}</option>
          {OWNERS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} data={rows} pageSize={10} />

      <ModalBase open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title} size="md">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                { label: t('deals.columns.value'), value: formatCurrency(selected.value, i18n.language) },
                { label: t('deals.columns.probability'), value: `${selected.probability}%` },
                { label: t('deals.columns.contact'), value: contactName(contacts, selected.contactId) },
                { label: t('deals.columns.company'), value: companyName(companies, selected.companyId) },
                { label: t('deals.columns.owner'), value: selected.owner },
                { label: t('deals.expectedClose'), value: formatDate(selected.expectedClose, i18n.language) },
              ].map((f) => (
                <div key={f.label} className="rounded-lg border border-themed p-3">
                  <p className="text-xs text-muted">{f.label}</p>
                  <p className="mt-0.5 font-medium text-heading">{f.value}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-heading">{t('deals.moveStage')}</p>
              <div className="flex flex-wrap gap-2">
                {STAGES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      moveDealStage(selected.id, s.id as StageId)
                      setSelected({ ...selected, stage: s.id, probability: getStage(s.id).probability })
                      notify(t('deals.stageChanged', { stage: t(`stages.${s.nameKey}`) }))
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      selected.stage === s.id ? 'border-brand-400 bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'border-themed text-muted hover:border-brand-300'
                    }`}
                  >
                    {t(`stages.${s.nameKey}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-xs text-muted dark:bg-gray-900/40">
              <IconBase name="info" size={14} /> {t('deals.detailHint')}
            </div>
          </div>
        )}
      </ModalBase>
    </>
  )
}
