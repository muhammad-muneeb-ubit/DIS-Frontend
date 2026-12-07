import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileStack,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import DocumentTable from '../components/documents/DocumentTable'
import { previewDocuments } from '../data/previewDocuments'

const previewStats = [
  {
    label: 'Total documents',
    value: '1,284',
    note: 'Preview metric',
    icon: FileStack,
    tone: 'bg-brand-50 text-brand-600',
  },
  {
    label: 'Completed',
    value: '1,196',
    note: 'Preview metric',
    icon: CheckCircle2,
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    label: 'Processing',
    value: '24',
    note: 'Preview metric',
    icon: Clock3,
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    label: 'Failed',
    value: '8',
    note: 'Preview metric',
    icon: AlertCircle,
    tone: 'bg-rose-50 text-rose-600',
  },
]

export default function Dashboard() {
  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="Good to see you"
        description="A clear view of your document processing workspace."
        action={
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 self-start rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 sm:self-auto"
          >
            Upload a document <ArrowRight size={16} />
          </Link>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5">
        <Sparkles size={17} className="mt-0.5 shrink-0 text-amber-700" />
        <div>
          <p className="text-xs font-semibold text-amber-900">Preview data</p>
          <p className="mt-0.5 text-xs leading-5 text-amber-800">
            The metrics and recent rows below are sample UI data, not records from your
            backend. A documents-list API is not available yet.
          </p>
        </div>
      </div>

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Document statistics preview"
      >
        {previewStats.map(({ label, value, note, icon: Icon, tone }) => (
          <article
            key={label}
            className="rounded-xl border border-line bg-white p-5 shadow-card"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] font-medium text-slate-500">{label}</p>
                <p className="mt-3 text-[28px] font-semibold leading-none tracking-tight text-ink">
                  {value}
                </p>
              </div>
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
                <Icon size={19} strokeWidth={1.8} />
              </span>
            </div>
            <p className="mt-4 text-[11px] text-slate-400">{note}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 overflow-hidden rounded-xl border border-line bg-white shadow-card">
        <div className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink">Recent documents</h2>
            <p className="mt-1 text-xs text-muted">Example rows for the dashboard preview</p>
          </div>
          <Link
            to="/documents"
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            Explore documents <ArrowRight size={14} />
          </Link>
        </div>
        <DocumentTable documents={previewDocuments} />
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <Sparkles size={16} />
            </span>
            <h2 className="text-sm font-semibold text-ink">From upload to insight</h2>
          </div>
          <p className="mt-3 max-w-xl text-xs leading-5 text-muted">
            Add a supported file and DIS will store it, extract readable content, and
            classify it. Visit the document details page to follow the processing
            workflow.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {['Upload', 'Process', 'Review results'].map((step, index) => (
              <span
                key={step}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] text-brand-600 shadow-sm">
                  {index + 1}
                </span>
                {step}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl bg-slate-900 p-5 text-white sm:p-6">
          <div>
            <p className="text-xs font-medium text-slate-300">Ready to get started?</p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight">
              Bring your documents into focus.
            </h2>
          </div>
          <Link
            to="/upload"
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
          >
            Upload your first file <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </>
  )
}
