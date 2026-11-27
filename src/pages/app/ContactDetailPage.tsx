import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCrmStore } from '@/stores/crm'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { formatCurrency, formatDate, fromNow } from '@/lib/format'
import { companyName } from '@/data/query'
import PageHeader from '@/components/app/PageHeader'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Tabs from '@/components/ui/Tabs'
import EmptyState from '@/components/ui/EmptyState'
import TagPill from '@/components/crm/TagPill'
import StagePill from '@/components/crm/StagePill'
import ActivityTimeline from '@/components/crm/ActivityTimeline'
import IconBase from '@/components/ui/IconBase'

export default function ContactDetailPage() {
  const { t, i18n } = useTranslation()
  const { id } = useParams()
  const cid = Number(id)
  const contacts = useCrmStore((s) => s.contacts)
  const companies = useCrmStore((s) => s.companies)
  const deals = useCrmStore((s) => s.deals)
  const activities = useCrmStore((s) => s.activities)
  const notes = useCrmStore((s) => s.notes)
  const addNote = useCrmStore((s) => s.addNote)
  const toggleActivity = useCrmStore((s) => s.toggleActivity)
  const notify = useUiStore((s) => s.notifySuccess)
  const user = useAuthStore((s) => s.user)

  const contact = contacts.find((c) => c.id === cid)
  usePageTitle(contact?.name)

  const [tab, setTab] = useState(0)
  const [noteText, setNoteText] = useState('')

  const contactActivities = useMemo(() => activities.filter((a) => a.contactId === cid).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [activities, cid])
  const contactDeals = useMemo(() => deals.filter((d) => d.contactId === cid), [deals, cid])
  const contactNotes = useMemo(() => notes.filter((n) => n.contactId === cid).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), [notes, cid])

  if (!contact) {
    return (
      <EmptyState
        icon="users"
        title={t('contacts.notFound')}
        action={<Link to="/app/contatos" className="text-sm font-medium text-brand-600">{t('common.back')}</Link>}
      />
    )
  }

  function submitNote() {
    if (!noteText.trim()) return
    addNote({ body: noteText.trim(), contactId: cid, dealId: null, author: user?.name ?? 'Você' })
    setNoteText('')
    notify(t('notes.added'))
  }

  const overview = (
    <div className="grid gap-5 sm:grid-cols-2">
      {[
        { icon: 'mail', label: t('contacts.columns.email'), value: contact.email },
        { icon: 'phone', label: t('contacts.columns.phone'), value: contact.phone },
        { icon: 'briefcase', label: t('contacts.columns.company'), value: companyName(companies, contact.companyId) },
        { icon: 'user', label: t('contacts.columns.title'), value: contact.title },
        { icon: 'users', label: t('contacts.columns.owner'), value: contact.owner },
        { icon: 'clock', label: t('contacts.createdAt'), value: formatDate(contact.createdAt, i18n.language) },
      ].map((f) => (
        <div key={f.label} className="flex items-center gap-3 rounded-xl border border-themed p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase name={f.icon} size={18} />
          </span>
          <div>
            <p className="text-xs text-muted">{f.label}</p>
            <p className="text-sm font-medium text-heading">{f.value}</p>
          </div>
        </div>
      ))}
    </div>
  )

  const activitiesTab =
    contactActivities.length > 0 ? (
      <ActivityTimeline activities={contactActivities} onToggle={(aid) => { toggleActivity(aid); notify(t('activities.updated')) }} />
    ) : (
      <EmptyState icon="activity" title={t('activities.empty')} />
    )

  const notesTab = (
    <div>
      <div className="flex gap-2">
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          rows={2}
          placeholder={t('notes.placeholder')}
          className="focus-ring flex-1 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
        />
        <button type="button" onClick={submitNote} className="self-end rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          {t('notes.add')}
        </button>
      </div>
      {contactNotes.length > 0 ? (
        <ul className="mt-5 space-y-3">
          {contactNotes.map((n) => (
            <li key={n.id} className="rounded-xl border border-themed p-4">
              <p className="text-sm text-body">{n.body}</p>
              <p className="mt-2 text-xs text-muted">{n.author} · {fromNow(n.createdAt, i18n.language)}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-center text-sm text-muted">{t('notes.empty')}</p>
      )}
    </div>
  )

  const dealsTab =
    contactDeals.length > 0 ? (
      <ul className="space-y-3">
        {contactDeals.map((d) => (
          <li key={d.id} className="flex items-center justify-between rounded-xl border border-themed p-4">
            <div>
              <p className="text-sm font-medium text-heading">{d.title}</p>
              <p className="mt-1"><StagePill stage={d.stage} size="sm" /></p>
            </div>
            <span className="text-sm font-semibold text-heading">{formatCurrency(d.value, i18n.language)}</span>
          </li>
        ))}
      </ul>
    ) : (
      <EmptyState icon="dollar" title={t('deals.empty')} />
    )

  return (
    <>
      <PageHeader
        title={contact.name}
        crumbs={[
          { label: t('appNav.contacts'), href: '/app/contatos', icon: 'users' },
          { label: contact.name },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <aside className="surface-card h-fit rounded-2xl border p-6 text-center">
          <Avatar src={contact.avatar} name={contact.name} size="xl" />
          <h2 className="mt-4 text-lg font-bold text-heading">{contact.name}</h2>
          <p className="text-sm text-muted">{contact.title}</p>
          <div className="mt-3 flex justify-center">
            <Badge color={contact.status === 'customer' ? 'success' : contact.status === 'inactive' ? 'gray' : 'brand'}>
              {t(`contacts.statuses.${contact.status}`)}
            </Badge>
          </div>
          {contact.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {contact.tags.map((tag) => <TagPill key={tag} tag={tag} />)}
            </div>
          )}
          <div className="mt-5 flex justify-center gap-2">
            <a href={`mailto:${contact.email}`} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              <IconBase name="mail" size={16} /> {t('contacts.email')}
            </a>
            <a href={`tel:${contact.phone}`} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white hover:bg-brand-600">
              <IconBase name="phone" size={16} /> {t('contacts.call')}
            </a>
          </div>
        </aside>

        <div className="surface-card rounded-2xl border p-6">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { label: t('contacts.tabs.overview'), icon: 'info', content: overview },
              { label: t('contacts.tabs.activities'), icon: 'activity', content: activitiesTab },
              { label: t('contacts.tabs.notes'), icon: 'file-text', content: notesTab },
              { label: t('contacts.tabs.deals'), icon: 'dollar', content: dealsTab },
            ]}
          />
        </div>
      </div>
    </>
  )
}
