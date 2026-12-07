import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 20000,
})

export async function uploadDocument(file, onUploadProgress) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/documents/upload', formData, {
    onUploadProgress: (event) => {
      if (event.total) {
        onUploadProgress?.(Math.round((event.loaded * 100) / event.total))
      }
    },
  })

  return response.data
}

export async function getDocument(documentId) {
  const response = await api.get(`/documents/${encodeURIComponent(documentId)}`)
  return response.data
}

export async function getHealth() {
  const response = await api.get('/health')
  return response.data
}

export function getApiErrorMessage(error) {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).filter(Boolean).join(', ')
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Check your connection and try again.'
  }
  if (error?.response?.status === 404) {
    return 'This document could not be found, or the document details endpoint is not available yet.'
  }
  if (error?.message === 'Network Error') {
    return 'Could not reach the API. Check that the backend is running and the API URL is correct.'
  }
  return error?.message || 'Something went wrong. Please try again.'
}
