<script setup lang="ts">
import { ref, watch } from 'vue'
import { ImageUploader, ImageList, WatermarkConfig, ActionPanel } from '@/components'
import { useImageManager, useWatermarkProcessor } from '@/composables'

const { images, addImages, removeImage, clearImages, updateDateFormat, resetProcessedState } = useImageManager()
const { config, exportConfig, isProcessing, isPaused, progress, process, pause, stop } = useWatermarkProcessor()

const actionPanelRef = ref<InstanceType<typeof ActionPanel>>()

// 监听日期格式变化
watch(() => config.value.dateFormat, (newFormat) => {
  updateDateFormat(newFormat)
})

// 监听配置变化，重置处理状态
watch([() => config.value, () => exportConfig.value], () => {
  resetProcessedState()
}, { deep: true })

// 处理上传
async function handleUpload(files: File[]) {
  await addImages(files, config.value.dateFormat)
}

// 处理图片
async function handleProcess() {
  await process(images.value)
}

// 暂停处理
function handlePause() {
  pause()
}

// 停止处理
function handleStop() {
  stop()
}

// 下载单张图片
function handleDownload(image: any) {
  actionPanelRef.value?.downloadSingle(image)
}
</script>

<template>
  <div class="app-container">
    <!-- 顶部标题栏 -->
    <header class="app-header">
      <h1>图片批量时间戳处理工具</h1>
      <span class="app-desc">时间戳来源于照片的EXIF元数据 · 所有处理均在本地完成</span>
    </header>

    <!-- 主体内容 -->
    <div class="main-content">
      <!-- 左侧面板：上传+图片列表 -->
      <div class="left-panel">
        <!-- 上传区域 -->
        <div class="upload-section">
          <ImageUploader @upload="handleUpload" />
        </div>

        <!-- 图片列表 -->
        <div class="image-section">
          <ImageList
            :images="images"
            @remove="removeImage"
            @download="handleDownload"
            @clear="clearImages"
          />
        </div>
      </div>

      <!-- 右侧面板：配置+操作 -->
      <div class="right-panel">
        <WatermarkConfig
          v-model:config="config"
          v-model:exportConfig="exportConfig"
        />

        <ActionPanel
          ref="actionPanelRef"
          :images="images"
          :is-processing="isProcessing"
          :is-paused="isPaused"
          :progress="progress"
          @process="handleProcess"
          @pause="handlePause"
          @stop="handleStop"
        />
      </div>
    </div>
  </div>
</template>

<style>
/* 全局样式重置 */
html, body {
  height: 100%;
  overflow: hidden;
}

#app {
  height: 100%;
}
</style>

<style scoped>
.app-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-header h1 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
}

.app-desc {
  font-size: 13px;
  opacity: 0.85;
}

.main-content {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  min-height: 0;
}

.left-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.upload-section {
  flex-shrink: 0;
}

.image-section {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.right-panel {
  width: 340px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  max-height: 100%;
}

/* 响应式 */
@media (max-width: 900px) {
  .main-content {
    flex-direction: column;
  }

  .right-panel {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    overflow-y: visible;
  }

  .image-section {
    min-height: 200px;
  }
}
</style>