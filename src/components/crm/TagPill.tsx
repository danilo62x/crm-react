import { useTranslation } from 'react-i18next'
import { TAG_COLORS } from '@/data/stages'
import Badge from '@/components/ui/Badge'

type BadgeColor = 'brand' | 'success' | 'warning' | 'error' | 'gray'

interface Props {
  tag: string
}

/** Renders a contact tag as a soft badge, translated where a label exists. */
export default function TagPill({ tag }: Props) {
  const { t } = useTranslation()
  const color = (TAG_COLORS[tag] ?? 'gray') as BadgeColor
  return <Badge color={color}>{t(`tags.${tag}`, tag)}</Badge>
}
