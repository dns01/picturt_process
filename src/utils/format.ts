import type { WatermarkPosition } from '@/types'

/**
 * 格式化日期
 * 支持格式占位符：YYYY(年), MM(月), DD(日), HH(时), mm(分), ss(秒)
 */
export function formatDate(date: Date, format: string): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 计算水印在Canvas上的位置
 */
export function calculateWatermarkPosition(
  canvasWidth: number,
  canvasHeight: number,
  textWidth: number,
  textHeight: number,
  position: WatermarkPosition,
  offsetX: number,
  offsetY: number
): { x: number; y: number } {
  const positions: Record<WatermarkPosition, () => { x: number; y: number }> = {
    topLeft: () => ({ x: offsetX, y: textHeight + offsetY }),
    topRight: () => ({ x: canvasWidth - textWidth - offsetX, y: textHeight + offsetY }),
    bottomLeft: () => ({ x: offsetX, y: canvasHeight - offsetY }),
    bottomRight: () => ({ x: canvasWidth - textWidth - offsetX, y: canvasHeight - offsetY }),
    center: () => ({
      x: (canvasWidth - textWidth) / 2,
      y: (canvasHeight + textHeight) / 2
    })
  }

  return positions[position]()
}

/**
 * 生成唯一ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

/**
 * 生成文件名
 */
export function generateFileName(
  originalName: string,
  timestamp: string,
  pattern: 'original_timestamp' | 'timestamp' | 'original',
  format: 'jpeg' | 'png'
): string {
  const ext = format === 'jpeg' ? 'jpg' : 'png'
  const baseName = originalName.replace(/\.[^/.]+$/, '')

  switch (pattern) {
    case 'original_timestamp':
      return `${baseName}_${timestamp.replace(/[:\s]/g, '-')}.${ext}`
    case 'timestamp':
      return `${timestamp.replace(/[:\s]/g, '-')}.${ext}`
    case 'original':
      return `${baseName}.${ext}`
    default:
      return `${baseName}.${ext}`
  }
}