import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { fromNow } from '@/lib/format'
import type { Activity, ActivityType } from '@/data/types'

const TYPE_ICON: Record<ActivityType, string> = {
  call: 'phone',
  email: 'mail',
  meeting: 'users',
  task: 'check-circle',
}

const TYPE_COLOR: Record<ActivityType, string> = {
  call: 'text-brand-500 bg-brand-50 dark:bg-brand-500/15',
  email: 'text-blue-light-500 bg-blue-light-50 dark:bg-blue-light-500/15',
  meeting: 'text-warning-600 bg-warning-50 dark:bg-warning-500/15',
  task: 'text-success-600 bg-success-50 dark:bg-success-500/15',
}

interface Props {
  activities: Activity[]
  onToggle?: (id: number) => void
}

export default function ActivityTimeline({ activities, onToggle }: Props) {
  const { t, i18n } = useTranslation()
  if (activities.length === 0) {
    return <p className="py-6 text-center text-sm text-muted">{t('activities.empty')}</p>
  }
  return (
    <ol className="relative space-y-5 before:absolute before:left-[18px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--tx-border)]">
      {activities.map((a) => (
        <li key={a.id} className="relative flex gap-4">
          <span className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${TYPE_COLOR[a.type]}`}>
            <IconBase name={TYPE_ICON[a.type]} size={16} />
          </span>
          <div className="flex-1 pt-0.5">
            <div className="flex items-start justify-between gap-3">
              <p className={`text-sm font-medium ${a.status === 'done' ? 'text-muted line-through' : 'text-heading'}`}>
                {a.title}
              </p>
              {onToggle && (
                <button
                  type="button"
                  onClick={() => onToggle(a.id)}
                  className={`shrink-0 rounded-md border px-2 py-0.5 text-xs transition ${
                    a.status === 'done'
                      ? 'border-success-200 text-success-600 dark:border-success-500/30'
                      : 'border-themed text-muted hover:border-brand-300 hover:text-brand-600'
                  }`}
                >
                  {a.status === 'done' ? t('activities.done') : t('activities.markDone')}
                </button>
              )}
            </div>
            <p className="mt-0.5 text-xs text-muted">
              {t(`activities.types.${a.type}`)} · {a.owner} · {fromNow(a.date, i18n.language)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
