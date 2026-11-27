import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { useCrmStore } from '@/stores/crm'
import { useUiStore } from '@/stores/ui'
import { OWNERS } from '@/data/stages'
import ModalBase from '@/components/ui/ModalBase'
import { TextField, SelectField } from '@/components/ui/FormikField'
import type { Contact, ContactStatus } from '@/data/types'

interface Props {
  open: boolean
  onClose: () => void
  contact?: Contact | null
}

const STATUSES: ContactStatus[] = ['lead', 'active', 'customer', 'inactive']

export default function ContactModal({ open, onClose, contact }: Props) {
  const { t } = useTranslation()
  const companies = useCrmStore((s) => s.companies)
  const addContact = useCrmStore((s) => s.addContact)
  const updateContact = useCrmStore((s) => s.updateContact)
  const notify = useUiStore((s) => s.notifySuccess)
  const editing = Boolean(contact)

  const schema = Yup.object({
    name: Yup.string().required(t('contacts.errors.name')),
    email: Yup.string().email(t('contacts.errors.email')).required(t('contacts.errors.email')),
  })

  return (
    <ModalBase open={open} onClose={onClose} title={editing ? t('contacts.editTitle') : t('contacts.newTitle')} size="lg">
      <Formik
        enableReinitialize
        initialValues={{
          name: contact?.name ?? '',
          email: contact?.email ?? '',
          phone: contact?.phone ?? '',
          title: contact?.title ?? '',
          companyId: contact?.companyId != null ? String(contact.companyId) : '',
          owner: contact?.owner ?? OWNERS[0],
          status: contact?.status ?? 'lead',
          tags: contact?.tags.join(', ') ?? '',
        }}
        validationSchema={schema}
        onSubmit={(values, { setSubmitting }) => {
          const tags = values.tags.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
          const payload = {
            name: values.name,
            email: values.email,
            phone: values.phone,
            title: values.title,
            companyId: values.companyId ? Number(values.companyId) : null,
            owner: values.owner,
            status: values.status as ContactStatus,
            tags,
          }
          if (editing && contact) {
            updateContact(contact.id, payload)
            notify(t('contacts.updated'))
          } else {
            addContact(payload)
            notify(t('contacts.created'))
          }
          setSubmitting(false)
          onClose()
        }}
      >
        <Form className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="name" label={t('contacts.columns.name')} placeholder="Maria Silva" />
            <TextField name="email" label={t('contacts.columns.email')} type="email" placeholder="maria@empresa.com" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="phone" label={t('contacts.columns.phone')} placeholder="+55 11 90000-0000" />
            <TextField name="title" label={t('contacts.columns.title')} placeholder={t('contacts.columns.title')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField name="companyId" label={t('contacts.columns.company')}>
              <option value="">—</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </SelectField>
            <SelectField name="owner" label={t('contacts.columns.owner')}>
              {OWNERS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </SelectField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField name="status" label={t('contacts.columns.status')}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{t(`contacts.statuses.${s}`)}</option>
              ))}
            </SelectField>
            <TextField name="tags" label={t('contacts.tagsLabel')} hint={t('contacts.tagsHint')} placeholder="vip, hot" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {t('common.cancel')}
            </button>
            <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {t('common.save')}
            </button>
          </div>
        </Form>
      </Formik>
    </ModalBase>
  )
}
