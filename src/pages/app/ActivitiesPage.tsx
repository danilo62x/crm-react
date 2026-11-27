import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCrmStore } from '@/stores/crm'
import { useUiStore } from '@/stores/ui'
import { OWNERS } from '@/data/stages'
import { isToday } from '@/data/query'
import type { ActivityType } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import ActivityTimeline from '@/components/crm/ActivityTimeline'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'

const TYPES: ActivityType[] = ['call', 'email', 'meeting', 'task']

export default function ActivitiesPage() {
  const { t } = useTranslation()
  usePageTitle(t('activities.title'))
  const activities = useCrmStore((s) => s.activities)
  const contacts = useCrmStore((s) => s.contacts)
  const addActivity = useCrmStore((s) => s.addActivity)
  const toggleActivity = useCrmStore((s) => s.toggleActivity)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [typeFilter, setTypeFilter] = useState('')

  const filtered = useMemo(
    () => (typeFilter ? activities.filter((a) => a.type === typeFilter) : activities),
    [activities, typeFilter]
  )

  const open = filtered.filter((a) => a.status === 'open')
  const today = open.filter((a) => isToday(a.date)).sort((a, b) => +new Date(a.date) - +new Date(b.date))
  const upcoming = open.filter((a) => !isToday(a.date) && +new Date(a.date) > Date.now()).sort((a, b) => +new Date(a.date) - +new Date(b.date))
  const done = filtered.filter((a) => a.status === 'done').sort((a, b) => +new Date(b.date) - +new Date(a.date))

  const handleToggle = (id: number) => { toggleActivity(id); notify(t('activities.updated')) }

  const schema = Yup.object({ title: Yup.string().required(t('activities.errors.title')) })
  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  const Section = ({ titleKey, items, count }: { titleKey: string; items: typeof activities; count: number }) => (
    <div className="surface-card rounded-2xl border p-5">
      <div className="mb-4 flex items-center gap-2">
        <h3 className="text-base font-semibold text-heading">{t(titleKey)}</h3>
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">{count}</span>
      </div>
      {items.length > 0 ? (
        <ActivityTimeline activities={items} onToggle={handleToggle} />
      ) : (
        <p className="py-4 text-center text-sm text-muted">{t('activities.empty')}</p>
      )}
    </div>
  )

  return (
    <>
      <PageHeader
        title={t('activities.title')}
        subtitle={t('activities.subtitle')}
        action={
          <button type="button" onClick={() => setModalOpen(true)} className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="plus" size={16} /> {t('activities.new')}
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={selectCls}>
          <option value="">{t('activities.filters.allTypes')}</option>
          {TYPES.map((tp) => (
            <option key={tp} value={tp}>{t(`activities.types.${tp}`)}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Section titleKey="activities.sections.today" items={today} count={today.length} />
        <Section titleKey="activities.sections.upcoming" items={upcoming} count={upcoming.length} />
        <Section titleKey="activities.sections.done" items={done} count={done.length} />
      </div>

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('activities.newTitle')} size="md">
        <Formik
          initialValues={{ title: '', type: 'task' as ActivityType, contactId: '', owner: OWNERS[0], date: new Date().toISOString().slice(0, 10) }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting }) => {
            addActivity({
              title: values.title,
              type: values.type,
              status: 'open',
              date: new Date(values.date).toISOString(),
              contactId: values.contactId ? Number(values.contactId) : null,
              dealId: null,
              owner: values.owner,
            })
            notify(t('activities.created'))
            setSubmitting(false)
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="title" label={t('activities.columns.title')} placeholder={t('activities.titlePlaceholder')} />
            <div className="grid grid-cols-2 gap-4">
              <SelectField name="type" label={t('activities.columns.type')}>
                {TYPES.map((tp) => (
                  <option key={tp} value={tp}>{t(`activities.types.${tp}`)}</option>
                ))}
              </SelectField>
              <TextField name="date" label={t('activities.columns.date')} type="date" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <SelectField name="contactId" label={t('activities.columns.contact')}>
                <option value="">—</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </SelectField>
              <SelectField name="owner" label={t('activities.columns.owner')}>
                {OWNERS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </SelectField>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {t('activities.create')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
