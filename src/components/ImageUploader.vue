<script setup lang="ts">
import { ref } from 'vue'
import { UploadFilled } from '@element-plus/icons-vue'

const emit = defineEmits<{
  (e: 'upload', files: File[]): void
}>()

const fileInput = ref<HTMLInputElement>()
const isDragging = ref(false)

function handleDrop(e: DragEvent) {
  e.preventDefault()
  isDragging.value = false

  const files = Array.from(e.dataTransfer?.files || [])
  if (files.length > 0) {
    emit('upload', files)
  }
}

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  isDragging.value = true
}

function handleDragLeave() {
  isDragging.value = false
}

function handleClick() {
  fileInput.value?.click()
}

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  const files = Array.from(target.files || [])
  if (files.length > 0) {
    emit('upload', files)
  }
  target.value = ''
}
</script>

<template>
  <div
    class="upload-area"
    :class="{ 'is-dragging': isDragging }"
    @drop="handleDrop"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @click="handleClick"
  >
    <input
      ref="fileInput"
      type="file"
      multiple
      accept="image/*"
      style="display: none"
      @change="handleFileChange"
    />
    <div class="upload-icon">
      <el-icon :size="32"><UploadFilled /></el-icon>
    </div>
    <div class="upload-text">
      <span class="upload-title">拖拽图片到此处或点击上传</span>
      <span class="upload-hint">支持 JPG、PNG、WEBP 等格式</span>
    </div>
  </div>
</template>

<style scoped>
.upload-area {
  background: white;
  border: 2px dashed #d9e0e8;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-area:hover {
  border-color: #667eea;
  background: #f8f9ff;
}

.upload-area.is-dragging {
  border-color: #667eea;
  background: #f0f4ff;
  border-style: solid;
}

.upload-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.upload-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.upload-title {
  font-size: 15px;
  color: #303133;
  font-weight: 500;
}

.upload-hint {
  font-size: 12px;
  color: #909399;
}
</style>