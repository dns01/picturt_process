import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { extractExifDate, getFileModifiedDate, formatDate, generateId, calculateMD5 } from '@/utils'
import type { ImageItem } from '@/types'

export function useImageManager() {
  const images = ref<ImageItem[]>([])
  const isProcessing = ref(false)

  /**
   * 添加图片
   */
  async function addImages(files: File[], dateFormat: string): Promise<void> {
    let duplicateCount = 0
    let addedCount = 0

    for (const file of files) {
      // 验证文件类型
      if (!file.type.startsWith('image/')) continue

      // 计算文件MD5
      const md5 = await calculateMD5(file)

      // 检查MD5是否已存在
      if (images.value.some(img => img.md5 === md5)) {
        duplicateCount++
        continue
      }

      const id = generateId()
      const preview = URL.createObjectURL(file)

      // 尝试提取EXIF日期
      let exifDate = await extractExifDate(file)

      // 如果没有EXIF日期，使用文件修改时间
      if (!exifDate) {
        exifDate = getFileModifiedDate(file)
      }

      const imageItem: ImageItem = {
        id,
        file,
        name: file.name,
        md5,
        preview,
        exifDate,
        formattedDate: formatDate(exifDate, dateFormat),
        processed: false,
        processing: false
      }

      images.value.push(imageItem)
      addedCount++
    }

    // 提示用户
    if (duplicateCount > 0) {
      ElMessage.warning(`已跳过 ${duplicateCount} 张重复图片`)
    }
    if (addedCount > 0) {
      ElMessage.success(`成功添加 ${addedCount} 张图片`)
    }
  }

  /**
   * 移除图片
   */
  function removeImage(id: string): void {
    const index = images.value.findIndex(img => img.id === id)
    if (index > -1) {
      const image = images.value[index]
      // 释放URL
      URL.revokeObjectURL(image.preview)
      if (image.processedUrl) {
        URL.revokeObjectURL(image.processedUrl)
      }
      images.value.splice(index, 1)
    }
  }

  /**
   * 清空所有图片
   */
  function clearImages(): void {
    for (const image of images.value) {
      URL.revokeObjectURL(image.preview)
      if (image.processedUrl) {
        URL.revokeObjectURL(image.processedUrl)
      }
    }
    images.value = []
  }

  /**
   * 更新日期格式
   */
  function updateDateFormat(newFormat: string): void {
    for (const image of images.value) {
      if (image.exifDate) {
        image.formattedDate = formatDate(image.exifDate, newFormat)
      }
    }
  }

  /**
   * 重置处理状态
   */
  function resetProcessedState(): void {
    for (const image of images.value) {
      if (image.processedUrl) {
        URL.revokeObjectURL(image.processedUrl)
      }
      image.processed = false
      image.processing = false
      image.processedUrl = undefined
      image.error = undefined
    }
  }

  return {
    images,
    isProcessing,
    addImages,
    removeImage,
    clearImages,
    updateDateFormat,
    resetProcessedState
  }
}