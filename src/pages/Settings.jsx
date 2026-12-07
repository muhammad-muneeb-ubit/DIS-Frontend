import { useEffect, useState } from 'react'
import { CheckCircle2, CircleHelp, Server, ShieldCheck, XCircle } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import { getApiErrorMessage, getHealth } from '../services/api'
import { formatFileSize, SUPPORTED_FORMATS } from '../utils/documents'

export default function Settings() {
  const [apiState, setApiState] = useState('checking')
  const [apiError, setApiError] = useState('')
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'

  useEffect(() => {
    let active = true
    getHealth()
      .then((response) => {
        if (!active) return
        if (response?.status === 'healthy') {
          setApiState('connected')
          setApiError('')
        } else {
          setApiState('unavailable')
          setApiError('The health endpoint returned an unexpected response.')
        }
      })
      .catch((error) => {
        if (!active) return
        setApiState('unavailable')
        setApiError(getApiErrorMessage(error))
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Application and API connection information."
      />

      <div className="grid max-w-4xl gap-5">
        <section className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <Server size={17} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">API connection</h2>
              <p className="mt-1 text-xs text-muted">
                Frontend requests use the configured API base URL.
              </p>
            </div>
          </div>
          <div className="mt-5 divide-y divide-line rounded-lg border border-line">
            <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-muted">API base URL</span>
              <code className="break-all rounded bg-slate-50 px-2 py-1 font-mono text-xs text-slate-700">
                {apiBaseUrl}
              </code>
            </div>
            <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-muted">Connection status</span>
              <div className="flex items-center gap-2">
                {apiState === 'connected' ? (
                  <CheckCircle2 size={15} className="text-emerald-600" />
                ) : apiState === 'checking' ? (
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
                ) : (
                  <XCircle size={15} className="text-rose-600" />
                )}
                <span className="text-xs font-medium text-slate-700">
                  {apiState === 'checking'
                    ? 'Checking…'
                    : apiState === 'connected'
                      ? 'Connected'
                      : 'Unavailable'}
                </span>
              </div>
              {apiError && (
                <p role="status" className="text-xs text-rose-700 sm:max-w-sm sm:text-right">
                  {apiError}
                </p>
              )}
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-slate-400" />
            API keys and provider credentials remain on the backend and are not included
            in this frontend.
          </p>
        </section>

        <section className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600">
              <CircleHelp size={17} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">Supported files</h2>
              <p className="mt-1 text-xs text-muted">
                Limits match the current FastAPI validation rules.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {SUPPORTED_FORMATS.filter((format) => format.extension !== 'JPEG').map(
              (format) => (
                <div
                  key={format.extension}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-3"
                >
                  <span className="text-xs font-medium text-slate-700">
                    .{format.extension.toLowerCase()}
                  </span>
                  <span className="text-xs text-muted">
                    Up to {formatFileSize(format.limit)}
                  </span>
                </div>
              ),
            )}
          </div>
          <p className="mt-4 text-[11px] leading-5 text-amber-800">
            The backend caps PDF, DOCX, and XLSX at 10 MB, although the initial
            product brief specifies 20 MB.
          </p>
        </section>

        <section className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
          <h2 className="text-sm font-semibold text-ink">Application</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Product
              </dt>
              <dd className="mt-1 text-sm text-slate-700">
                DIS — Document Intelligence System
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Frontend
              </dt>
              <dd className="mt-1 text-sm text-slate-700">React + Vite</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  )
}
