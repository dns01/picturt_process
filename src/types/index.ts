// 图片项
export interface ImageItem {
  id: string
  file: File
  name: string
  md5: string // 文件MD5哈希值
  preview: string // 预览URL (URL.createObjectURL)
  exifDate: Date | null // EXIF拍摄时间
  formattedDate: string // 格式化后的时间字符串
  processed: boolean // 是否已处理
  processing: boolean // 是否正在处理
  error?: string // 错误信息
  processedUrl?: string // 处理后的图片URL
}

// 水印位置
export type WatermarkPosition = 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' | 'center'

// 水印配置
export interface WatermarkConfig {
  position: WatermarkPosition
  fontSize: number
  fontFamily: string
  color: string
  opacity: number
  shadow: boolean
  shadowColor: string
  shadowBlur: number
  dateFormat: string // 时间格式化模板
  offsetX: number
  offsetY: number
}

// 导出配置
export interface ExportConfig {
  format: 'jpeg' | 'png'
  quality: number // 0-1
  fileNamePattern: 'original_timestamp' | 'timestamp' | 'original'
}

// 默认水印配置
export const defaultWatermarkConfig: WatermarkConfig = {
  position: 'bottomRight',
  fontSize: 24,
  fontFamily: 'Arial, sans-serif',
  color: '#ffffff',
  opacity: 0.9,
  shadow: true,
  shadowColor: 'rgba(0, 0, 0, 0.5)',
  shadowBlur: 4,
  dateFormat: 'YYYY-MM-DD HH:mm:ss',
  offsetX: 20,
  offsetY: 20
}

// 默认导出配置
export const defaultExportConfig: ExportConfig = {
  format: 'jpeg',
  quality: 0.92,
  fileNamePattern: 'original_timestamp'
}