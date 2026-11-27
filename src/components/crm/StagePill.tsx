import { useTranslation } from 'react-i18next'
import { getStage } from '@/data/stages'
import type { StageId } from '@/data/types'

interface Props {
  stage: StageId
  size?: 'sm' | 'md'
}

/** Colored pill for a deal stage, using the stage's accent color. */
export default function StagePill({ stage, size = 'md' }: Props) {
  const { t } = useTranslation()
  const s = getStage(stage)
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${pad}`}
      style={{ backgroundColor: `${s.color}1f`, color: s.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
      {t(`stages.${s.nameKey}`)}
    </span>
  )
}
