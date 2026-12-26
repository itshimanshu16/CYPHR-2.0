import type { BeefStatus, ClaimType, DatePrecision } from '@/lib/supabase/database.types'

export const BEEF_STATUS_LABELS: Record<BeefStatus, string> = {
  ongoing: 'Ongoing',
  inactive: 'Inactive',
  resolved: 'Resolved',
}

export const CLAIM_TYPE_LABELS: Record<ClaimType, { label: string; description: string }> = {
  documented_fact: {
    label: 'Documented Fact',
    description: 'Directly verifiable release, date, or public record',
  },
  public_statement: {
    label: 'Public Statement',
    description: 'Direct statement made publicly by an artist or label',
  },
  media_report: {
    label: 'Media Report',
    description: 'Reported by a third-party publication or interview',
  },
  lyric_reference: {
    label: 'Lyric Reference',
    description: 'Interpretation of bars/references in a released track',
  },
  allegation: {
    label: 'Allegation / Disputed',
    description: 'Unverified or disputed public claim — not confirmed fact',
  },
}

export const CLAIM_TYPES = Object.keys(CLAIM_TYPE_LABELS) as ClaimType[]

export const DATE_PRECISION_LABELS: Record<DatePrecision, string> = {
  day: 'Exact date',
  month: 'Month',
  year: 'Year',
  approx: 'Approximate',
}
