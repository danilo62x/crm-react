import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCrmStore } from '@/stores/crm'
import { useUiStore } from '@/stores/ui'
import { filterContacts } from '@/data/query'
import { OWNERS } from '@/data/stages'
import type { Contact, ContactStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import TagPill from '@/components/crm/TagPill'
import ContactModal from '@/components/crm/ContactModal'
import IconBase from '@/components/ui/IconBase'

const STATUS_COLOR: Record<ContactStatus, 'brand' | 'success' | 'warning' | 'gray'> = {
  lead: 'warning',
  active: 'brand',
  customer: 'success',
  inactive: 'gray',
}

export default function ContactsPage() {
  const { t } = useTranslation()
  usePageTitle(t('contacts.title'))
  const navigate = useNavigate()
  const contacts = useCrmStore((s) => s.contacts)
  const companies = useCrmStore((s) => s.companies)
  const removeContact = useCrmStore((s) => s.removeContact)
  const notify = useUiStore((s) => s.notifySuccess)

  const [statusFilter, setStatusFilter] = useState('')
  const [ownerFilter, setOwnerFilter] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)

  const allTags = useMemo(() => Array.from(new Set(contacts.flatMap((c) => c.tags))).sort(), [contacts])

  const rows = useMemo(
    () => filterContacts(contacts, { status: statusFilter, owner: ownerFilter, tag: tagFilter }),
    [contacts, statusFilter, ownerFilter, tagFilter]
  )

  const columns = useMemo<ColumnDef<Contact, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('contacts.columns.name'),
        cell: ({ row }) => {
          const c = row.original
          return (
            <button type="button" onClick={() => navigate(`/app/contatos/${c.id}`)} className="flex items-center gap-3 text-left">
              <Avatar src={c.avatar} name={c.name} size="sm" />
              <div>
                <p className="font-medium text-heading hover:text-brand-600">{c.name}</p>
                <p className="text-xs text-muted">{c.email}</p>
              </div>
            </button>
          )
        },
      },
      {
        accessorKey: 'title',
        header: t('contacts.columns.title'),
        cell: ({ row }) => <span className="text-muted">{row.original.title}</span>,
      },
      {
        accessorKey: 'companyId',
        header: t('contacts.columns.company'),
        cell: ({ row }) => companies.find((co) => co.id === row.original.companyId)?.name ?? '—',
      },
      {
        id: 'tags',
        header: t('contacts.columns.tags'),
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.tags.slice(0, 2).map((tag) => (
              <TagPill key={tag} tag={tag} />
            ))}
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: t('contacts.columns.status'),
        cell: ({ row }) => <Badge color={STATUS_COLOR[row.original.status]}>{t(`contacts.statuses.${row.original.status}`)}</Badge>,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <button
              type="button"
              onClick={() => { setEditing(row.original); setModalOpen(true) }}
              className="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
              aria-label={t('common.edit')}
            >
              <IconBase name="edit" size={16} />
            </button>
            <button
              type="button"
              onClick={() => { removeContact(row.original.id); notify(t('contacts.removed')) }}
              className="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10"
              aria-label={t('common.delete')}
            >
              <IconBase name="trash" size={16} />
            </button>
          </div>
        ),
      },
    ],
    [t, companies, navigate, removeContact, notify]
  )

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader
        title={t('contacts.title')}
        subtitle={t('contacts.subtitle')}
        action={
          <button
            type="button"
            onClick={() => { setEditing(null); setModalOpen(true) }}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('contacts.new')}
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectCls}>
          <option value="">{t('contacts.filters.allStatuses')}</option>
          {(['lead', 'active', 'customer', 'inactive'] as ContactStatus[]).map((s) => (
            <option key={s} value={s}>{t(`contacts.statuses.${s}`)}</option>
          ))}
        </select>
        <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className={selectCls}>
          <option value="">{t('contacts.filters.allOwners')}</option>
          {OWNERS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} className={selectCls}>
          <option value="">{t('contacts.filters.allTags')}</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>{t(`tags.${tag}`, tag)}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} data={rows} pageSize={8} />

      <ContactModal open={modalOpen} onClose={() => setModalOpen(false)} contact={editing} />
    </>
  )
}
