import type { TransactionAttachment } from '@/domain/models'

export const MAX_ATTACHMENT_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_ATTACHMENTS_PER_TX = 4

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function isImageAttachment(att: Pick<TransactionAttachment, 'mimeType'>): boolean {
  return att.mimeType.startsWith('image/')
}

export function isPdfAttachment(att: Pick<TransactionAttachment, 'mimeType'>): boolean {
  return att.mimeType === 'application/pdf'
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error(`Gagal membaca file "${file.name}".`))
    reader.readAsDataURL(file)
  })
}

async function compressImageDataUrl(
  rawDataUrl: string,
  mimeType: string,
): Promise<{ dataUrl: string; mimeType: string; size: number }> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const maxDim = 1400
      let { width, height } = img
      if (width <= maxDim && height <= maxDim && rawDataUrl.length < 450_000) {
        resolve({
          dataUrl: rawDataUrl,
          mimeType,
          size: Math.round((rawDataUrl.length * 3) / 4),
        })
        return
      }

      const scale = Math.min(1, maxDim / Math.max(width, height))
      width = Math.round(width * scale)
      height = Math.round(height * scale)

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve({
          dataUrl: rawDataUrl,
          mimeType,
          size: Math.round((rawDataUrl.length * 3) / 4),
        })
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      const outMime = 'image/jpeg'
      const compressed = canvas.toDataURL(outMime, 0.82)
      resolve({
        dataUrl: compressed,
        mimeType: outMime,
        size: Math.round((compressed.length * 3) / 4),
      })
    }
    img.onerror = () => {
      resolve({
        dataUrl: rawDataUrl,
        mimeType,
        size: Math.round((rawDataUrl.length * 3) / 4),
      })
    }
    img.src = rawDataUrl
  })
}

export async function fileToAttachment(file: File): Promise<TransactionAttachment> {
  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    throw new Error(
      `File "${file.name}" melebihi batas 5 MB (${formatFileSize(file.size)}).`,
    )
  }

  const rawDataUrl = await readFileAsDataUrl(file)
  const mime = file.type || 'application/octet-stream'

  let finalDataUrl = rawDataUrl
  let finalMime = mime
  let finalSize = file.size

  if (
    mime === 'image/jpeg' ||
    mime === 'image/png' ||
    mime === 'image/webp'
  ) {
    const compressed = await compressImageDataUrl(rawDataUrl, mime)
    finalDataUrl = compressed.dataUrl
    finalMime = compressed.mimeType
    finalSize = compressed.size
  }

  return {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    mimeType: finalMime,
    size: finalSize,
    dataUrl: finalDataUrl,
    uploadedAt: new Date().toISOString(),
  }
}

export function downloadAttachment(att: TransactionAttachment): void {
  const link = document.createElement('a')
  link.href = att.dataUrl
  link.download = att.name
  document.body.appendChild(link)
  link.click()
  link.remove()
}
