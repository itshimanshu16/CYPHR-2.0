import type { PostCategory, ReportReason } from '@/lib/supabase/database.types'

export const POST_CATEGORY_LABELS: Record<PostCategory, string> = {
  releases: 'Music & Releases',
  lyrics_bars: 'Lyrics & Bars',
  artists: 'Artists',
  beef_diss: 'Beef & Diss Tracks',
  underground: 'Underground DHH',
  opinions: 'Opinions & Takes',
  culture: 'Scene & Culture',
}

export const POST_CATEGORIES = Object.keys(POST_CATEGORY_LABELS) as PostCategory[]

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  spam: 'Spam or self-promo',
  harassment: 'Harassment or threats',
  hate: 'Hate speech',
  misinformation: 'Misinformation / false claim',
  impersonation: 'Impersonation',
  copyright: 'Copyright / rights issue',
  other: 'Other issue',
}

export const REPORT_REASONS = Object.keys(REPORT_REASON_LABELS) as ReportReason[]
