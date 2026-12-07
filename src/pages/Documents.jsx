import { useMemo, useState } from 'react'
import { Database, Search } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import DocumentTable from '../components/documents/DocumentTable'
import { previewDocuments } from '../data/previewDocuments'
import { humanize } from '../utils/documents'

export default function Documents() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')

  const categories = useMemo(
    () => [...new Set(previewDocuments.map((document) => document.documentCategory))],
    [],
  )
  const filteredDocuments = previewDocuments.filter((document) => {
    const matchesQuery = document.fileName.toLowerCase().includes(query.toLowerCase())
    const matchesCategory =
      category === 'all' || document.documentCategory === category
    const matchesStatus = status === 'all' || document.processingStatus === status
    return matchesQuery && matchesCategory && matchesStatus
  })

  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="All documents"
        description="Search and review documents in your workspace."
      />

      <div className="mb-5 flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3.5">
        <Database size={17} className="mt-0.5 shrink-0 text-sky-700" />
        <div>
          <p className="text-xs font-semibold text-sky-900">
            Live document list isn’t connected
          </p>
          <p className="mt-0.5 text-xs leading-5 text-sky-800">
            The backend has no list endpoint. Rows below are local preview examples;
            search and filters apply only to these examples. Add a paginated
            <code className="mx-1 rounded bg-white/70 px-1 py-0.5 text-[11px]">
              GET /documents
            </code>
            endpoint to show live records.
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-white shadow-card">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:p-5">
          <label className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Search documents"
              className="w-full rounded-lg border border-line bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </label>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="category-filter">
              Filter by category
            </label>
            <select
              id="category-filter"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="min-w-0 rounded-lg border border-line bg-white px-3 py-2.5 text-xs text-slate-600 outline-none focus:border-brand-500 sm:text-sm"
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {humanize(item)}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="status-filter">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="min-w-0 rounded-lg border border-line bg-white px-3 py-2.5 text-xs text-slate-600 outline-none focus:border-brand-500 sm:text-sm"
            >
              <option value="all">All statuses</option>
              <option value="uploaded">Uploaded</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
        <DocumentTable documents={filteredDocuments} />
        <div className="border-t border-line px-5 py-3 text-[11px] text-slate-400">
          Showing {filteredDocuments.length} sample{' '}
          {filteredDocuments.length === 1 ? 'document' : 'documents'} · preview only
        </div>
      </section>
    </>
  )
}
