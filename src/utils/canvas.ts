import type { WatermarkConfig, ExportConfig, ImageItem } from '@/types'
import { calculateWatermarkPosition } from './format'

/**
 * 创建图片对象
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/**
 * 在图片上绘制水印
 */
export async function drawWatermark(
  imageItem: ImageItem,
  config: WatermarkConfig,
  exportConfig: ExportConfig
): Promise<Blob | null> {
  try {
    const img = await loadImage(imageItem.preview)

    // 创建Canvas
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight

    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    // 绘制原图
    ctx.drawImage(img, 0, 0)

    // 计算实际字体大小（根据图片尺寸缩放）
    const scale = Math.min(img.naturalWidth, img.naturalHeight) / 800
    const actualFontSize = Math.round(config.fontSize * Math.max(scale, 0.5))

    // 设置文字样式
    ctx.font = `${actualFontSize}px ${config.fontFamily}`
    ctx.fillStyle = config.color
    ctx.globalAlpha = config.opacity
    ctx.textBaseline = 'bottom'

    // 设置阴影
    if (config.shadow) {
      ctx.shadowColor = config.shadowColor
      ctx.shadowBlur = config.shadowBlur * scale
      ctx.shadowOffsetX = 2 * scale
      ctx.shadowOffsetY = 2 * scale
    }

    // 获取格式化的时间字符串
    const timestamp = imageItem.formattedDate

    // 测量文字宽度
    const textMetrics = ctx.measureText(timestamp)
    const textWidth = textMetrics.width
    const textHeight = actualFontSize

    // 计算实际偏移量
    const actualOffsetX = Math.round(config.offsetX * scale)
    const actualOffsetY = Math.round(config.offsetY * scale)

    // 计算位置
    const position = calculateWatermarkPosition(
      canvas.width,
      canvas.height,
      textWidth,
      textHeight,
      config.position,
      actualOffsetX,
      actualOffsetY
    )

    // 绘制文字
    ctx.fillText(timestamp, position.x, position.y)

    // 转换为Blob
    return new Promise((resolve) => {
      const mimeType = exportConfig.format === 'jpeg' ? 'image/jpeg' : 'image/png'
      canvas.toBlob(
        (blob) => resolve(blob),
        mimeType,
        exportConfig.quality
      )
    })
  } catch (error) {
    console.error('Failed to draw watermark:', error)
    return null
  }
}

/**
 * 批量处理图片
 */
export async function processImages(
  images: ImageItem[],
  config: WatermarkConfig,
  exportConfig: ExportConfig,
  onProgress?: (index: number, total: number) => void,
  shouldPause?: () => boolean,
  onPause?: () => void
): Promise<'completed' | 'paused'> {
  for (let i = 0; i < images.length; i++) {
    // 检查是否需要暂停
    if (shouldPause?.()) {
      onPause?.()
      return 'paused'
    }

    const image = images[i]
    if (image.processed || image.processing) continue

    image.processing = true
    onProgress?.(i, images.length)

    try {
      const blob = await drawWatermark(image, config, exportConfig)
      if (blob) {
        image.processedUrl = URL.createObjectURL(blob)
        image.processed = true
      } else {
        image.error = '处理失败'
      }
    } catch (error) {
      image.error = error instanceof Error ? error.message : '处理失败'
    } finally {
      image.processing = false
    }
  }

  onProgress?.(images.length, images.length)
  return 'completed'
}