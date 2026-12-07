import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  FileText,
  FolderOpen,
  X,
} from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import { getApiErrorMessage, uploadDocument } from '../services/api'
import {
  ACCEPTED_FILE_TYPES,
  formatFileSize,
  SUPPORTED_FORMATS,
  validateDocumentFile,
} from '../utils/documents'

export default function Upload() {
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)

  function chooseFile(candidate) {
    if (!candidate) return
    const validationError = validateDocumentFile(candidate)
    setNotice('')
    setProgress(0)
    if (validationError) {
      setFile(null)
      setError(validationError)
      return
    }
    setError('')
    setFile(candidate)
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    chooseFile(event.dataTransfer.files?.[0])
  }

  async function handleUpload() {
    if (!file || uploading) return
    setUploading(true)
    setError('')
    setNotice('')
    try {
      const response = await uploadDocument(file, setProgress)
      const uploadedDocument = response?.data
      if (!response?.success || !uploadedDocument?.documentId) {
        throw new Error('The server response did not include a document ID.')
      }
      setProgress(100)
      setNotice('Upload complete. Opening processing status…')
      navigate(`/documents/${encodeURIComponent(uploadedDocument.documentId)}`, {
        state: {
          uploadSuccess: true,
          fileName: uploadedDocument.fileName || file.name,
        },
      })
    } catch (uploadError) {
      setError(getApiErrorMessage(uploadError))
    } finally {
      setUploading(false)
    }
  }

  const extension = file?.name.split('.').pop()?.toUpperCase()

  return (
    <>
      <PageHeader
        eyebrow="Add to your workspace"
        title="Upload a document"
        description="Upload a file to begin extraction and AI classification."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
        <section className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-7">
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed px-5 py-12 text-center transition sm:px-8 ${
              dragging
                ? 'border-brand-500 bg-brand-50/70'
                : 'border-slate-200 bg-slate-50/50 hover:border-brand-300 hover:bg-brand-50/30'
            }`}
          >
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <FileUp size={25} strokeWidth={1.7} />
            </span>
            <h2 className="mt-5 text-base font-semibold text-ink">
              Drop your file here
            </h2>
            <p className="mt-1.5 text-sm text-muted">or browse files from your device</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FolderOpen size={16} />
              Browse files
            </button>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_FILE_TYPES}
              className="sr-only"
              onChange={(event) => {
                chooseFile(event.target.files?.[0])
                event.target.value = ''
              }}
            />
            <p className="mt-4 text-xs text-slate-400">
              PDF, DOCX, XLSX, CSV, TXT, JPG, JPEG, PNG
            </p>
          </div>

          {file && (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-line p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-50 text-slate-500">
                <FileText size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                <p className="mt-1 text-xs text-muted">
                  {extension} · {formatFileSize(file.size)}
                </p>
                {uploading && (
                  <div
                    className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-label="Upload progress"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-brand-600 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </div>
              {!uploading && (
                <button
                  type="button"
                  onClick={() => {
                    setFile(null)
                    setError('')
                    setNotice('')
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Remove selected file"
                >
                  <X size={17} />
                </button>
              )}
              {uploading && (
                <span className="text-xs font-medium tabular-nums text-brand-700">
                  {progress}%
                </span>
              )}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-5 text-rose-800"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="mt-5 flex gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800"
            >
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse justify-between gap-3 border-t border-line pt-5 sm:flex-row sm:items-center">
            <p className="text-[11px] leading-5 text-muted">
              Files are sent to the configured DIS API. The backend performs final
              validation.
            </p>
            <button
              type="button"
              onClick={handleUpload}
              disabled={!file || uploading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {uploading ? 'Uploading…' : 'Upload document'}
            </button>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-xl border border-line bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-ink">File requirements</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Current limits mirror the backend validator.
            </p>
            <div className="mt-4 divide-y divide-line">
              {SUPPORTED_FORMATS.filter(
                (format) => format.extension !== 'JPEG',
              ).map((format) => (
                <div
                  key={format.extension}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <span className="font-medium text-slate-600">{format.extension}</span>
                  <span className="text-muted">{formatFileSize(format.limit)} max</span>
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2.5 text-[11px] leading-4 text-amber-800">
              The current backend allows up to 10 MB for PDF, DOCX, and XLSX files.
              This is stricter than the 20 MB limit in the product brief.
            </p>
          </section>
          <section className="rounded-xl border border-line bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-ink">What happens next?</h2>
            <ol className="mt-4 space-y-4">
              {[
                ['Stored securely', 'Your original file is stored in Cloudflare R2.'],
                ['Processed by DIS', 'Readable content is extracted and classified.'],
                ['Review results', 'Follow the processing status on the details page.'],
              ].map(([title, description], index) => (
                <li key={title} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-semibold text-brand-700">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">{title}</p>
                    <p className="mt-1 text-[11px] leading-4 text-muted">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </>
  )
}
