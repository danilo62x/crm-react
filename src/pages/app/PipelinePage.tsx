import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCrmStore } from '@/stores/crm'
import { useUiStore } from '@/stores/ui'
import { PIPELINE_STAGES, getStage, OWNERS } from '@/data/stages'
import { dealsByStage } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import type { StageId } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DealCard from '@/components/crm/DealCard'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'

export default function PipelinePage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('pipeline.title'))
  const navigate = useNavigate()
  const deals = useCrmStore((s) => s.deals)
  const contacts = useCrmStore((s) => s.contacts)
  const companies = useCrmStore((s) => s.companies)
  const moveDealStage = useCrmStore((s) => s.moveDealStage)
  const addDeal = useCrmStore((s) => s.addDeal)
  const notify = useUiStore((s) => s.notifySuccess)

  const [dragId, setDragId] = useState<number | null>(null)
  const [overStage, setOverStage] = useState<StageId | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const grouped = useMemo(() => dealsByStage(deals), [deals])

  function handleDragStart(e: React.DragEvent, id: number) {
    setDragId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(id))
  }
  function handleDrop(stage: StageId) {
    if (dragId != null) {
      const deal = deals.find((d) => d.id === dragId)
      if (deal && deal.stage !== stage) {
        moveDealStage(dragId, stage)
        notify(t('pipeline.moved', { stage: t(`stages.${getStage(stage).nameKey}`) }))
      }
    }
    setDragId(null)
    setOverStage(null)
  }

  const schema = Yup.object({
    title: Yup.string().required(t('deals.errors.title')),
    value: Yup.number().min(0, t('deals.errors.value')).required(t('deals.errors.value')),
  })

  return (
    <>
      <PageHeader
        title={t('pipeline.title')}
        subtitle={t('pipeline.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('deals.new')}
          </button>
        }
      />

      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => {
          const list = grouped[stage.id] ?? []
          const total = list.reduce((s, d) => s + d.value, 0)
          const isOver = overStage === stage.id
          return (
            <div
              key={stage.id}
              onDragOver={(e) => {
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                if (overStage !== stage.id) setOverStage(stage.id)
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverStage(null)
              }}
              onDrop={() => handleDrop(stage.id)}
              className={`flex w-72 shrink-0 flex-col rounded-2xl border p-3 transition ${
                isOver ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed bg-card-bg surface-card'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                  <span className="text-sm font-semibold text-heading">{t(`stages.${stage.nameKey}`)}</span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
                    {list.length}
                  </span>
                </div>
              </div>
              <p className="mb-3 text-xs font-medium text-muted">{formatCurrency(total, i18n.language)}</p>

              <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style={{ minHeight: 80 }}>
                {list.map((deal) => (
                  <DealCard
                    key={deal.id}
                    deal={deal}
                    dragging={dragId === deal.id}
                    onDragStart={handleDragStart}
                    onDragEnd={() => {
                      setDragId(null)
                      setOverStage(null)
                    }}
                    onClick={() => navigate('/app/negocios')}
                  />
                ))}
                {list.length === 0 && (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-6 text-xs text-muted">
                    {t('pipeline.dropHere')}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('deals.newModalTitle')} size="md">
        <Formik
          initialValues={{ title: '', value: 0, stage: 'lead' as StageId, contactId: '', companyId: '', owner: OWNERS[0] }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting }) => {
            addDeal({
              title: values.title,
              value: Number(values.value),
              stage: values.stage,
              probability: getStage(values.stage).probability,
              contactId: values.contactId ? Number(values.contactId) : null,
              companyId: values.companyId ? Number(values.companyId) : null,
              owner: values.owner,
              expectedClose: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
            })
            notify(t('deals.created'))
            setSubmitting(false)
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="title" label={t('deals.columns.title')} placeholder={t('deals.titlePlaceholder')} />
            <div className="grid grid-cols-2 gap-4">
              <TextField name="value" label={t('deals.columns.value')} type="number" min={0} />
              <SelectField name="stage" label={t('deals.columns.stage')}>
                {PIPELINE_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>{t(`stages.${s.nameKey}`)}</option>
                ))}
              </SelectField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <SelectField name="contactId" label={t('deals.columns.contact')}>
                <option value="">—</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </SelectField>
              <SelectField name="companyId" label={t('deals.columns.company')}>
                <option value="">—</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </SelectField>
            </div>
            <SelectField name="owner" label={t('deals.columns.owner')}>
              {OWNERS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </SelectField>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {t('deals.create')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
