import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import PageHeader from '../components/common/PageHeader'
import StatusBadge from '../components/common/StatusBadge'
import { previewDocuments } from '../data/previewDocuments'
import { getApiErrorMessage, getDocument } from '../services/api'
import { formatDate, formatFileSize, humanize } from '../utils/documents'

function FieldLabel({ children }) {
  return (
    <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
      {children}
    </span>
  )
}

function StructuredValue({ value, depth = 0 }) {
  if (value === null || value === undefined || value === '') {
    return <span className="text-sm text-slate-400">Not provided</span>
  }
  if (typeof value === 'boolean') {
    return <span className="text-sm text-slate-700">{value ? 'Yes' : 'No'}</span>
  }
  if (typeof value !== 'object') {
    return <span className="break-words text-sm text-slate-700">{String(value)}</span>
  }
  if (Array.isArray(value)) {
    if (value.length > 0 && value.every((item) => item && typeof item === 'object' && !Array.isArray(item))) {
      const columns = [...new Set(value.flatMap((item) => Object.keys(item)))]
      return (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[400px] text-left">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {humanize(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {value.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {columns.map((column) => (
                    <td key={column} className="px-3 py-2.5 text-xs text-slate-700">
                      <StructuredValue value={row[column]} depth={depth + 1} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    return (
      <ul className="space-y-2">
        {value.map((item, index) => (
          <li key={index} className="rounded-lg bg-slate-50 px-3 py-2">
            <StructuredValue value={item} depth={depth + 1} />
          </li>
        ))}
      </ul>
    )
  }
  return (
    <dl className={`grid gap-3 ${depth === 0 ? 'sm:grid-cols-2' : ''}`}>
      {Object.entries(value).map(([key, child]) => (
        <div
          key={key}
          className={`min-w-0 ${child && typeof child === 'object' ? 'sm:col-span-2' : ''}`}
        >
          <FieldLabel>{humanize(key)}</FieldLabel>
          <StructuredValue value={child} depth={depth + 1} />
        </div>
      ))}
    </dl>
  )
}

function ProcessingState({ status, errorMessage }) {
  if (status === 'failed') {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle size={19} className="mt-0.5 shrink-0 text-rose-600" />
          <div>
            <h2 className="text-sm font-semibold text-rose-900">Processing failed</h2>
            <p className="mt-1 text-xs leading-5 text-rose-800">
              {errorMessage || 'The document could not be processed.'}
            </p>
            <p className="mt-2 text-xs text-rose-700">
              Check that the file is readable and in a supported format before
              uploading it again.
            </p>
          </div>
        </div>
      </div>
    )
  }
  if (status === 'uploaded' || status === 'processing') {
    return (
      <div className="rounded-xl border border-brand-100 bg-brand-50/70 p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-brand-600">
            {status === 'processing' ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Clock3 size={18} />
            )}
          </span>
          <div>
            <h2 className="text-sm font-semibold text-brand-900">
              {status === 'processing'
                ? 'Your document is being processed'
                : 'Upload successful — waiting for processing'}
            </h2>
            <p className="mt-1 text-xs leading-5 text-brand-800">
              This page checks for updates automatically. Results will appear here
              when processing is complete.
            </p>
          </div>
        </div>
      </div>
    )
  }
  return null
}

export default function DocumentDetails() {
  const { documentId = '' } = useParams()
  const location = useLocation()
  const uploadSuccess = location.state?.uploadSuccess
  const uploadedFileName = location.state?.fileName
  const previewDocument = previewDocuments.find(
    (document) => document.documentId === documentId,
  )
  const [loadedDocument, setLoadedDocument] = useState(null)
  const [loading, setLoading] = useState(!previewDocument)
  const [requestError, setRequestError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const document =
    previewDocument ||
    (loadedDocument?.documentId === documentId ? loadedDocument : null)
  const error =
    requestError?.documentId === documentId ? requestError.message : ''

  const loadDocument = useCallback(async () => {
    try {
      const response = await getDocument(documentId)
      const result = response?.data || response
      if (!result?.documentId || !result?.processingStatus) {
        throw new Error('The document details response is incomplete.')
      }
      setLoadedDocument(result)
      setRequestError(null)
      return result
    } catch (requestError) {
      setRequestError({
        documentId,
        message: getApiErrorMessage(requestError),
      })
      return null
    }
  }, [documentId])

  useEffect(() => {
    if (previewDocument) return undefined

    let active = true
    let timeoutId

    async function poll() {
      const result = await loadDocument()
      if (!active) return
      setLoading(false)
      if (
        result &&
        ['uploaded', 'processing'].includes(result.processingStatus)
      ) {
        timeoutId = window.setTimeout(poll, 3000)
      }
    }

    poll()
    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [attempt, documentId, loadDocument, previewDocument])

  function retry() {
    setLoading(true)
    setRequestError(null)
    setAttempt((value) => value + 1)
  }

  const isLoading =
    loading || (!previewDocument && !document && !error)

  if (isLoading) {
    return (
      <div>
        {uploadSuccess && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
          >
            <CheckCircle2 size={16} className="shrink-0" />
            {uploadedFileName || 'Document'} uploaded successfully. Checking processing status…
          </div>
        )}
        <div className="grid min-h-[360px] place-items-center rounded-xl border border-line bg-white shadow-card">
          <div className="text-center">
            <RefreshCw size={23} className="mx-auto animate-spin text-brand-600" />
            <p className="mt-3 text-sm font-medium text-ink">Loading document details</p>
            <p className="mt-1 text-xs text-muted">Connecting to the DIS API</p>
          </div>
        </div>
      </div>
    )
  }

  if (error && !document) {
    return (
      <div>
        {uploadSuccess && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
          >
            <CheckCircle2 size={16} className="shrink-0" />
            {uploadedFileName || 'Document'} uploaded successfully.
          </div>
        )}
        <Link
          to="/documents"
          className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-brand-700"
        >
          <ArrowLeft size={15} /> Back to documents
        </Link>
        <div className="rounded-xl border border-rose-200 bg-white p-6 shadow-card sm:p-8">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <AlertCircle size={21} />
          </span>
          <h1 className="mt-4 text-lg font-semibold text-ink">
            Couldn’t load document details
          </h1>
          <p role="alert" className="mt-2 max-w-xl text-sm leading-6 text-muted">
            {error}
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <RefreshCw size={15} /> Try again
          </button>
          <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-slate-500">
            The frontend expects{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5">
              GET /documents/{'{document_id}'}
            </code>
            . This endpoint is documented in the frontend brief but is not currently
            implemented in the FastAPI app.
          </p>
        </div>
      </div>
    )
  }

  if (!document) return null

  const confidence = Number(document.classificationConfidence)
  const confidencePercent = Number.isFinite(confidence)
    ? `${Math.round(confidence <= 1 ? confidence * 100 : confidence)}%`
    : '—'
  const aiOutput = document.aiOutput
  const isPreview = Boolean(previewDocument)

  return (
    <>
      <Link
        to={isPreview ? '/documents' : '/'}
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-brand-700"
      >
        <ArrowLeft size={15} /> {isPreview ? 'Back to documents' : 'Back to dashboard'}
      </Link>
      {uploadSuccess && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
        >
          <CheckCircle2 size={16} className="shrink-0" />
          {uploadedFileName || 'Document'} uploaded successfully.
        </div>
      )}
      <PageHeader
        eyebrow={isPreview ? 'Sample document · preview only' : 'Document record'}
        title={document.fileName || 'Untitled document'}
        description="Review the classification, processing status, and extracted output."
        action={<StatusBadge status={document.processingStatus} />}
      />

      {isPreview && (
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
          This is example content for the UI preview, not a document retrieved from
          your backend.
        </div>
      )}
      {error && document && (
        <div
          role="alert"
          className="mb-5 flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{error} Automatic status checks have paused.</span>
          <button
            type="button"
            onClick={retry}
            className="inline-flex shrink-0 items-center gap-1.5 font-semibold hover:text-rose-950"
          >
            <RefreshCw size={13} /> Try again
          </button>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.8fr)]">
        <div className="space-y-5">
          <ProcessingState
            status={document.processingStatus}
            errorMessage={document.errorMessage}
          />

          {document.processingStatus === 'completed' && (
            <section className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600">
                  <Sparkles size={16} />
                </span>
                <h2 className="text-sm font-semibold text-ink">AI results</h2>
              </div>
              {aiOutput?.summary && (
                <div className="mt-5 rounded-lg bg-slate-50 p-4">
                  <FieldLabel>Summary</FieldLabel>
                  <p className="text-sm leading-6 text-slate-700">{aiOutput.summary}</p>
                </div>
              )}
              {aiOutput?.outputType === 'structured' &&
                aiOutput.structuredData && (
                  <div className="mt-5">
                    <FieldLabel>Extracted information</FieldLabel>
                    <StructuredValue value={aiOutput.structuredData} />
                  </div>
                )}
              {aiOutput?.outputType === 'markdown' && aiOutput.markdownContent && (
                <div className="markdown-body mt-5">
                  <ReactMarkdown>{aiOutput.markdownContent}</ReactMarkdown>
                </div>
              )}
              {!aiOutput?.summary &&
                !aiOutput?.structuredData &&
                !aiOutput?.markdownContent && (
                  <div className="mt-5 rounded-lg border border-dashed border-line px-4 py-6 text-center">
                    <CheckCircle2 size={20} className="mx-auto text-emerald-500" />
                    <p className="mt-2 text-sm font-medium text-ink">
                      Classification complete
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      The current backend response does not include AI summary or
                      extracted output fields yet.
                    </p>
                  </div>
                )}
            </section>
          )}

          {document.processingStatus !== 'completed' &&
            document.processingStatus !== 'failed' && (
              <section className="rounded-xl border border-line bg-white p-5 shadow-card">
                <h2 className="text-sm font-semibold text-ink">Processing timeline</h2>
                <div className="mt-5 flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 size={16} />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-ink">File uploaded</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {formatDate(document.uploadedAt)}
                    </p>
                  </div>
                  <span className="mx-1 h-px flex-1 bg-slate-200" />
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-600">
                    <RefreshCw size={15} className="animate-spin" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-ink">Processing</p>
                    <p className="mt-0.5 text-[11px] text-muted">In progress</p>
                  </div>
                </div>
              </section>
            )}
        </div>

        <aside className="space-y-5">
          <section className="rounded-xl border border-line bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-ink">Document information</h2>
            <dl className="mt-5 space-y-4">
              <div>
                <FieldLabel>File type and size</FieldLabel>
                <p className="text-sm text-slate-700">
                  {(document.fileType || 'file').toUpperCase()} ·{' '}
                  {formatFileSize(document.fileSize)}
                </p>
              </div>
              <div>
                <FieldLabel>Category</FieldLabel>
                <p className="text-sm text-slate-700">
                  {humanize(document.documentCategory)}
                </p>
              </div>
              <div>
                <FieldLabel>Classification confidence</FieldLabel>
                <p className="text-sm text-slate-700">{confidencePercent}</p>
              </div>
              {document.classificationReason && (
                <div>
                  <FieldLabel>Classification reason</FieldLabel>
                  <p className="text-xs leading-5 text-slate-600">
                    {document.classificationReason}
                  </p>
                </div>
              )}
              <div>
                <FieldLabel>Processing status</FieldLabel>
                <StatusBadge status={document.processingStatus} />
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-line bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-ink">Activity</h2>
            <div className="mt-4 space-y-4">
              <div className="flex gap-3">
                <CalendarDays size={16} className="mt-0.5 text-slate-400" />
                <div>
                  <FieldLabel>Uploaded</FieldLabel>
                  <p className="text-xs text-slate-700">
                    {formatDate(document.uploadedAt)}
                  </p>
                </div>
              </div>
              {document.processedAt && (
                <div className="flex gap-3">
                  <CheckCircle2 size={16} className="mt-0.5 text-emerald-500" />
                  <div>
                    <FieldLabel>Processed</FieldLabel>
                    <p className="text-xs text-slate-700">
                      {formatDate(document.processedAt)}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex gap-3">
                <FileText size={16} className="mt-0.5 text-slate-400" />
                <div className="min-w-0">
                  <FieldLabel>Document ID</FieldLabel>
                  <p className="break-all font-mono text-[10px] text-slate-500">
                    {document.documentId}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </>
  )
}
