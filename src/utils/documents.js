export const SUPPORTED_FORMATS = [
  { extension: 'PDF', limit: 10 * 1024 * 1024, mime: 'application/pdf' },
  {
    extension: 'DOCX',
    limit: 10 * 1024 * 1024,
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  {
    extension: 'XLSX',
    limit: 10 * 1024 * 1024,
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  { extension: 'CSV', limit: 10 * 1024 * 1024, mime: 'text/csv' },
  { extension: 'JPG', limit: 10 * 1024 * 1024, mime: 'image/jpeg' },
  { extension: 'JPEG', limit: 10 * 1024 * 1024, mime: 'image/jpeg' },
  { extension: 'PNG', limit: 10 * 1024 * 1024, mime: 'image/png' },
  { extension: 'TXT', limit: 5 * 1024 * 1024, mime: 'text/plain' },
]

const limitsByExtension = Object.fromEntries(
  SUPPORTED_FORMATS.map(({ extension, limit }) => [
    extension.toLowerCase(),
    limit,
  ]),
)

export const ACCEPTED_FILE_TYPES = '.pdf,.docx,.xlsx,.csv,.txt,.jpg,.jpeg,.png'

export function validateDocumentFile(file) {
  const extension = file.name.split('.').pop()?.toLowerCase()
  const limit = limitsByExtension[extension]

  if (!limit) {
    return 'This file type is not supported. Choose a PDF, DOCX, XLSX, CSV, TXT, JPG, JPEG, or PNG file.'
  }
  if (file.size === 0) return 'This file is empty. Choose a file with content.'
  if (file.size > limit) {
    return `${extension.toUpperCase()} files must be ${formatFileSize(limit)} or smaller.`
  }
  return ''
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let size = bytes / 1024
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex += 1
  }
  return `${size.toFixed(size < 10 ? 1 : 0)} ${units[unitIndex]}`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function humanize(value) {
  if (!value) return 'Uncategorized'
  return String(value)
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}
