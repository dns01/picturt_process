<script setup lang="ts">
import { Download, Check, VideoPause, VideoPlay, Close } from '@element-plus/icons-vue'
import type { ImageItem } from '@/types'
import { generateFileName, formatDate } from '@/utils'
import { saveAs } from 'file-saver'
import JSZip from 'jszip'

const props = defineProps<{
  images: ImageItem[]
  isProcessing: boolean
  isPaused: boolean
  progress: { current: number; total: number }
}>()

const emit = defineEmits<{
  (e: 'process'): void
  (e: 'pause'): void
  (e: 'stop'): void
}>()

function downloadSingle(image: ImageItem) {
  if (!image.processedUrl) return

  fetch(image.processedUrl)
    .then(res => res.blob())
    .then(blob => {
      const fileName = generateFileName(
        image.name,
        image.formattedDate,
        'original_timestamp',
        'jpeg'
      )
      saveAs(blob, fileName)
    })
}

function downloadAll() {
  const processedImages = props.images.filter(img => img.processed && img.processedUrl)

  if (processedImages.length === 0) return

  if (processedImages.length === 1) {
    downloadSingle(processedImages[0])
    return
  }

  const zip = new JSZip()
  const promises = processedImages.map(image => {
    return fetch(image.processedUrl!)
      .then(res => res.blob())
      .then(blob => {
        const fileName = generateFileName(
          image.name,
          image.formattedDate,
          'original_timestamp',
          'jpeg'
        )
        zip.file(fileName, blob)
      })
  })

  Promise.all(promises).then(() => {
    zip.generateAsync({ type: 'blob' }).then(content => {
      saveAs(content, `photos_${formatDate(new Date(), 'YYYY-MM-DD_HHmmss')}.zip`)
    })
  })
}

defineExpose({
  downloadSingle,
  downloadAll
})
</script>

<template>
  <div class="action-panel">
    <!-- 主操作按钮 -->
    <div class="main-actions">
      <button
        v-if="!isProcessing"
        class="action-btn process-btn"
        :class="{ disabled: images.length === 0 }"
        :disabled="images.length === 0"
        @click="emit('process')"
      >
        <el-icon><Check /></el-icon>
        <span>批量处理 ({{ images.length }} 张)</span>
      </button>

      <!-- 处理中状态 -->
      <template v-else>
        <button
          v-if="!isPaused"
          class="action-btn pause-btn"
          @click="emit('pause')"
        >
          <el-icon><VideoPause /></el-icon>
          <span>暂停</span>
        </button>
        <button
          v-else
          class="action-btn continue-btn"
          @click="emit('process')"
        >
          <el-icon><VideoPlay /></el-icon>
          <span>继续</span>
        </button>
        <button
          class="action-btn stop-btn"
          @click="emit('stop')"
        >
          <el-icon><Close /></el-icon>
          <span>停止</span>
        </button>
      </template>
    </div>

    <!-- 进度条 -->
    <div v-if="isProcessing" class="progress-bar">
      <div class="progress-fill" :style="{ width: `${(progress.current / progress.total) * 100}%` }"></div>
      <span class="progress-text">
        <template v-if="isPaused">已暂停 - </template>
        {{ progress.current }} / {{ progress.total }}
      </span>
    </div>

    <!-- 下载按钮 -->
    <button
      v-if="images.some(img => img.processed)"
      class="action-btn download-btn"
      @click="downloadAll"
    >
      <el-icon><Download /></el-icon>
      下载全部 ({{ images.filter(img => img.processed).length }})
    </button>
  </div>
</template>

<style scoped>
.action-panel {
  background: white;
  border-radius: 8px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.main-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  flex: 1;
  padding: 12px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s;
}

.process-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.process-btn:hover:not(.disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.process-btn.disabled {
  background: #c0c4cc;
  cursor: not-allowed;
}

.pause-btn {
  background: linear-gradient(135deg, #f6d365 0%, #fda085 100%);
  color: white;
}

.pause-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(253, 160, 133, 0.4);
}

.continue-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.continue-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.stop-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  color: white;
}

.stop-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(238, 90, 36, 0.4);
}

.download-btn {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
}

.download-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(17, 153, 142, 0.4);
}

.progress-bar {
  height: 24px;
  background: #f0f2f5;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s;
}

.progress-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #606266;
  font-weight: 500;
}
</style>