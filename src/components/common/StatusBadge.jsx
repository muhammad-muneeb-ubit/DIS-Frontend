import { AlertCircle, CheckCircle2, Clock3, LoaderCircle } from 'lucide-react'

const statusStyles = {
  uploaded: 'bg-slate-100 text-slate-700',
  processing: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  failed: 'bg-rose-50 text-rose-700',
}

const statusLabels = {
  uploaded: 'Uploaded',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
}

const statusIcons = {
  uploaded: Clock3,
  processing: LoaderCircle,
  completed: CheckCircle2,
  failed: AlertCircle,
}

export default function StatusBadge({ status = 'uploaded' }) {
  const Icon = statusIcons[status] || Clock3
  const style = statusStyles[status] || statusStyles.uploaded

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${style}`}
    >
      <Icon
        size={14}
        className={status === 'processing' ? 'animate-spin' : ''}
        aria-hidden="true"
      />
      {statusLabels[status] || statusLabels.uploaded}
    </span>
  )
}
