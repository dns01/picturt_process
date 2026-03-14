import { ref } from 'vue'
import type { WatermarkConfig, ExportConfig, ImageItem } from '@/types'
import { defaultWatermarkConfig, defaultExportConfig } from '@/types'
import { processImages } from '@/utils'

export function useWatermarkProcessor() {
  const config = ref<WatermarkConfig>({ ...defaultWatermarkConfig })
  const exportConfig = ref<ExportConfig>({ ...defaultExportConfig })
  const isProcessing = ref(false)
  const isPaused = ref(false)
  const progress = ref({ current: 0, total: 0 })

  // 暂停标志
  let pauseRequested = false

  /**
   * 处理图片
   */
  async function process(images: ImageItem[]): Promise<void> {
    if (isProcessing.value && !isPaused.value) return

    // 如果是继续处理
    if (isPaused.value) {
      isPaused.value = false
      pauseRequested = false
      await continueProcessing(images)
      return
    }

    isProcessing.value = true
    isPaused.value = false
    pauseRequested = false
    progress.value = { current: 0, total: images.length }

    await continueProcessing(images)
  }

  /**
   * 继续处理图片
   */
  async function continueProcessing(images: ImageItem[]): Promise<void> {
    try {
      const result = await processImages(
        images,
        config.value,
        exportConfig.value,
        (current, total) => {
          progress.value = { current, total }
        },
        () => pauseRequested, // 检查是否需要暂停
        () => {
          isPaused.value = true
        }
      )

      if (result === 'completed') {
        isProcessing.value = false
        isPaused.value = false
      }
    } catch (error) {
      isProcessing.value = false
      isPaused.value = false
    }
  }

  /**
   * 暂停处理
   */
  function pause(): void {
    if (isProcessing.value && !isPaused.value) {
      pauseRequested = true
    }
  }

  /**
   * 停止处理
   */
  function stop(): void {
    pauseRequested = true
    isProcessing.value = false
    isPaused.value = false
    progress.value = { current: 0, total: 0 }
  }

  /**
   * 重置配置
   */
  function resetConfig(): void {
    config.value = { ...defaultWatermarkConfig }
    exportConfig.value = { ...defaultExportConfig }
  }

  return {
    config,
    exportConfig,
    isProcessing,
    isPaused,
    progress,
    process,
    pause,
    stop,
    resetConfig
  }
}