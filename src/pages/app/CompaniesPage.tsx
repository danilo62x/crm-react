import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCrmStore } from '@/stores/crm'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import type { Company, CompanySize } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'

const SIZES: CompanySize[] = ['small', 'medium', 'large', 'enterprise']

export default function CompaniesPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('companies.title'))
  const companies = useCrmStore((s) => s.companies)
  const contacts = useCrmStore((s) => s.contacts)
  const deals = useCrmStore((s) => s.deals)
  const addCompany = useCrmStore((s) => s.addCompany)
  const removeCompany = useCrmStore((s) => s.removeCompany)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)

  const columns = useMemo<ColumnDef<Company, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('companies.columns.name'),
        cell: ({ row }) => {
          const c = row.original
          return (
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 font-bold text-brand-500 dark:bg-brand-500/15">
                {c.name.charAt(0)}
              </span>
              <div>
                <p className="font-medium text-heading">{c.name}</p>
                <p className="text-xs text-muted">{c.website}</p>
              </div>
            </div>
          )
        },
      },
      { accessorKey: 'industry', header: t('companies.columns.industry') },
      {
        accessorKey: 'size',
        header: t('companies.columns.size'),
        cell: ({ row }) => <Badge color="gray">{t(`companies.sizes.${row.original.size}`)}</Badge>,
      },
      {
        id: 'contacts',
        header: t('companies.columns.contacts'),
        cell: ({ row }) => contacts.filter((c) => c.companyId === row.original.id).length,
      },
      {
        id: 'value',
        header: t('companies.columns.value'),
        cell: ({ row }) => {
          const total = deals.filter((d) => d.companyId === row.original.id).reduce((s, d) => s + d.value, 0)
          return <span className="font-semibold text-heading">{formatCurrency(total, i18n.language)}</span>
        },
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => { removeCompany(row.original.id); notify(t('companies.removed')) }}
              className="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10"
              aria-label={t('common.delete')}
            >
              <IconBase name="trash" size={16} />
            </button>
          </div>
        ),
      },
    ],
    [t, i18n.language, contacts, deals, removeCompany, notify]
  )

  const schema = Yup.object({ name: Yup.string().required(t('companies.errors.name')) })

  return (
    <>
      <PageHeader
        title={t('companies.title')}
        subtitle={t('companies.subtitle')}
        action={
          <button type="button" onClick={() => setModalOpen(true)} className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="plus" size={16} /> {t('companies.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={companies} pageSize={8} />

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('companies.newTitle')} size="md">
        <Formik
          initialValues={{ name: '', industry: '', size: 'medium' as CompanySize, website: '', city: '' }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting }) => {
            addCompany(values)
            notify(t('companies.created'))
            setSubmitting(false)
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="name" label={t('companies.columns.name')} placeholder="Acme Inc." />
            <div className="grid grid-cols-2 gap-4">
              <TextField name="industry" label={t('companies.columns.industry')} placeholder="Software" />
              <SelectField name="size" label={t('companies.columns.size')}>
                {SIZES.map((s) => (
                  <option key={s} value={s}>{t(`companies.sizes.${s}`)}</option>
                ))}
              </SelectField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <TextField name="website" label={t('companies.columns.website')} placeholder="acme.com" />
              <TextField name="city" label={t('companies.columns.city')} placeholder="São Paulo" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
