import { useState, type FormEvent } from 'react'
import { REPORT_REASON_LABELS, REPORT_REASONS } from '@/features/community/constants'
import { submitReportFn } from '@/features/community/server'
import type { ReportReason, ReportTargetType } from '@/lib/supabase/database.types'

interface ReportButtonProps {
  targetType: ReportTargetType
  targetId: string
  isAuthenticated: boolean
}

export function ReportButton({ targetType, targetId, isAuthenticated }: ReportButtonProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason>('spam')
  const [details, setDetails] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  if (!isAuthenticated) return null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    setIsPending(true)
    try {
      const result = await submitReportFn({
        data: { targetType, targetId, reason, details },
      })
      setMessage({ ok: result.ok, text: result.message ?? (result.ok ? 'Reported.' : 'Failed.') })
      if (result.ok) {
        setDetails('')
        setOpen(false)
      }
    } catch {
      setMessage({ ok: false, text: 'Could not submit report.' })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="inline-flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev)
          setMessage(null)
        }}
        className="cursor-pointer font-mono text-[0.7rem] uppercase tracking-wider text-text-muted underline underline-offset-4 hover:text-status-warn"
      >
        {open ? 'Cancel report' : 'Report'}
      </button>

      {message ? (
        <span
          role={message.ok ? 'status' : 'alert'}
          className={`text-xs ${message.ok ? 'text-status-ok' : 'text-status-error'}`}
        >
          {message.text}
        </span>
      ) : null}

      {open ? (
        <form
          onSubmit={handleSubmit}
          className="mt-1 w-64 space-y-2 rounded-md border border-border-strong bg-canvas p-3 text-left"
        >
          <label className="block text-[0.7rem] font-medium text-text-secondary">
            Reason
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              className="mt-1 w-full rounded-sm border border-border-strong bg-surface px-2 py-1.5 text-xs text-text-primary"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {REPORT_REASON_LABELS[r]}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-[0.7rem] font-medium text-text-secondary">
            Details (optional)
            <textarea
              rows={2}
              maxLength={500}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="mt-1 w-full rounded-sm border border-border-strong bg-surface px-2 py-1.5 text-xs text-text-primary"
              placeholder="Short context for moderators"
            />
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="w-full cursor-pointer rounded-sm bg-status-warn/90 px-3 py-1.5 text-xs font-semibold text-canvas hover:bg-status-warn disabled:opacity-60"
          >
            {isPending ? 'Sending…' : 'Submit report'}
          </button>
        </form>
      ) : null}
    </div>
  )
}
