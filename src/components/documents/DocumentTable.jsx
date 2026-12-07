import { FileImage, FileSpreadsheet, FileText, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import { formatDate, formatFileSize, humanize } from '../../utils/documents'

function FileTypeIcon({ fileType }) {
  const type = fileType?.toLowerCase()
  const Icon =
    type === 'csv' || type === 'xlsx'
      ? FileSpreadsheet
      : ['jpg', 'jpeg', 'png'].includes(type)
        ? FileImage
        : FileText
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-50 text-slate-500">
      <Icon size={17} strokeWidth={1.8} />
    </span>
  )
}

export default function DocumentTable({ documents }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left">
        <thead>
          <tr className="border-y border-line bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3.5">Document</th>
            <th className="px-4 py-3.5">Category</th>
            <th className="px-4 py-3.5">Uploaded</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-5 py-3.5 text-right">Size</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {documents.map((document) => (
            <tr
              key={document.documentId}
              className="group transition hover:bg-slate-50/70"
            >
              <td className="px-5 py-4">
                <Link
                  to={`/documents/${document.documentId}`}
                  className="flex items-center gap-3"
                >
                  <FileTypeIcon fileType={document.fileType} />
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-ink group-hover:text-brand-700">
                      {document.fileName}
                    </span>
                    <span className="mt-0.5 block text-xs uppercase text-slate-400">
                      {document.fileType || 'file'}
                    </span>
                  </span>
                </Link>
              </td>
              <td className="px-4 py-4 text-[13px] text-slate-600">
                {humanize(document.documentCategory)}
              </td>
              <td className="px-4 py-4 text-[13px] text-slate-600">
                {formatDate(document.uploadedAt)}
              </td>
              <td className="px-4 py-4">
                <StatusBadge status={document.processingStatus} />
              </td>
              <td className="px-5 py-4 text-right text-[13px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  {formatFileSize(document.fileSize)}
                  <ArrowUpRight
                    size={14}
                    className="ml-1 text-slate-300 transition group-hover:text-brand-600"
                    aria-hidden="true"
                  />
                </span>
              </td>
            </tr>
          ))}
          {documents.length === 0 && (
            <tr>
              <td colSpan="5" className="px-5 py-12 text-center">
                <p className="text-sm font-medium text-ink">No matching documents</p>
                <p className="mt-1 text-xs text-muted">
                  Try changing your search or filters.
                </p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
