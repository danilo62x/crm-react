import { useTranslation } from 'react-i18next'
import { useCrmStore } from '@/stores/crm'
import { formatCurrency, formatDate } from '@/lib/format'
import { companyName, contactName } from '@/data/query'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import type { Deal } from '@/data/types'

interface Props {
  deal: Deal
  onDragStart: (e: React.DragEvent, dealId: number) => void
  onDragEnd: () => void
  onClick?: () => void
  dragging?: boolean
}

export default function DealCard({ deal, onDragStart, onDragEnd, onClick, dragging }: Props) {
  const { t, i18n } = useTranslation()
  const contacts = useCrmStore((s) => s.contacts)
  const companies = useCrmStore((s) => s.companies)
  const contact = contacts.find((c) => c.id === deal.contactId)

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, deal.id)}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={`surface-card cursor-grab rounded-xl border p-3 shadow-theme-xs transition active:cursor-grabbing hover:shadow-theme-md ${
        dragging ? 'opacity-40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-heading">{deal.title}</p>
        <IconBase name="dots-vertical" size={16} className="text-gray-400" />
      </div>
      <p className="mt-1 text-xs text-muted">{companyName(companies, deal.companyId)}</p>

      <p className="mt-3 text-base font-bold text-brand-600 dark:text-brand-400">{formatCurrency(deal.value, i18n.language)}</p>

      <div className="mt-3 flex items-center justify-between border-t border-themed pt-3">
        <div className="flex items-center gap-2">
          <Avatar src={contact?.avatar} name={contactName(contacts, deal.contactId)} size="xs" />
          <span className="text-xs text-muted">{deal.probability}%</span>
        </div>
        <span className="flex items-center gap-1 text-xs text-muted">
          <IconBase name="clock" size={13} />
          {formatDate(deal.expectedClose, i18n.language)}
        </span>
      </div>
      <span className="sr-only">{t('pipeline.dragHint')}</span>
    </div>
  )
}
