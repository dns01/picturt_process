<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { Delete, Loading, Warning, Check, Clock } from '@element-plus/icons-vue'
import { api as viewerApi } from 'v-viewer'
import type { ImageItem } from '@/types'
import type Viewer from 'viewerjs'

const props = defineProps<{
  images: ImageItem[]
}>()

const emit = defineEmits<{
  (e: 'remove', id: string): void
  (e: 'download', image: ImageItem): void
  (e: 'clear'): void
}>()

// 当前预览的图片索引
const currentViewIndex = ref(0)
let viewerInstance: Viewer | null = null
let currentHandleKeydown: ((e: KeyboardEvent) => void) | null = null

// 使用 viewerApi 预览图片，支持左右切换和 Delete 键删除
function openPreview(image: ImageItem) {
  // 找到当前图片的索引
  const currentIndex = props.images.findIndex(img => img.id === image.id)
  currentViewIndex.value = currentIndex >= 0 ? currentIndex : 0

  // 清理之前的事件监听
  if (currentHandleKeydown) {
    document.removeEventListener('keydown', currentHandleKeydown)
  }

  // 监听键盘事件
  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Delete') {
      deleteCurrentImage()
    }
  }
  currentHandleKeydown = handleKeydown

  // 删除当前预览的图片
  function deleteCurrentImage() {
    if (!viewerInstance) return

    const index = currentViewIndex.value
    if (index < 0 || index >= props.images.length) return

    const currentImage = props.images[index]
    const remainingCount = props.images.length - 1

    // 删除图片
    emit('remove', currentImage.id)

    // 关闭当前预览
    viewerInstance?.hide()
    viewerInstance = null
    document.removeEventListener('keydown', handleKeydown)

    // 如果还有剩余图片，等待 DOM 更新后打开下一张
    if (remainingCount > 0) {
      nextTick(() => {
        // 计算下一张的索引（如果删除的是最后一张，则显示新的最后一张）
        const nextIndex = Math.min(index, props.images.length - 1)
        if (nextIndex >= 0 && props.images[nextIndex]) {
          openPreview(props.images[nextIndex])
        }
      })
    }
  }

  viewerInstance = viewerApi({
    images: props.images.map(img => img.processedUrl || img.preview),
    options: {
      initialViewIndex: currentViewIndex.value,
      title: false,
      navbar: false,
      toolbar: {
        zoomIn: true,
        zoomOut: true,
        oneToOne: true,
        reset: true,
        prev: props.images.length > 1,
        next: props.images.length > 1,
        rotateLeft: true,
        rotateRight: true,
      },
      tooltip: true,
      movable: true,
      zoomable: true,
      rotatable: true,
      transition: false,
      viewed(event) {
        currentViewIndex.value = event.detail.index
      },
      hide() {
        document.removeEventListener('keydown', handleKeydown)
        viewerInstance = null
      },
      show() {
        document.addEventListener('keydown', handleKeydown)
      }
    }
  })
}

function getStatusIcon(image: ImageItem) {
  if (image.processing) return Loading
  if (image.error) return Warning
  if (image.processed) return Check
  return null
}

function getStatusClass(image: ImageItem) {
  if (image.processing) return 'status-processing'
  if (image.error) return 'status-error'
  if (image.processed) return 'status-success'
  return ''
}
</script>

<template>
  <div class="image-list-wrapper">
    <!-- 有图片时显示列表 -->
    <template v-if="images.length > 0">
      <div class="list-header">
        <span class="image-count">
          <span class="count-badge">{{ images.length }}</span>
          张图片
        </span>
        <el-button type="danger" size="small" text @click="emit('clear')">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>

      <div class="image-grid-container">
        <div class="image-grid">
          <div
            v-for="image in images"
            :key="image.id"
            class="image-card"
            :class="getStatusClass(image)"
          >
            <div class="image-preview" @click="openPreview(image)">
              <img :src="image.preview" :alt="image.name" />
              <div class="preview-overlay">
                <span>点击预览</span>
              </div>
              <div class="image-status" v-if="getStatusIcon(image)">
                <el-icon :size="18" :class="{ 'is-loading': image.processing }">
                  <component :is="getStatusIcon(image)" />
                </el-icon>
              </div>
            </div>

            <div class="image-info">
              <div class="image-name" :title="image.name">{{ image.name }}</div>
              <div class="image-date">
                <el-icon :size="12"><Clock /></el-icon>
                {{ image.formattedDate }}
              </div>
            </div>

            <div class="image-actions">
              <el-button
                v-if="image.processed"
                type="primary"
                size="small"
                round
                @click.stop="emit('download', image)"
              >
                下载
              </el-button>
              <span v-else-if="image.error" class="status-text error">失败</span>
              <span v-else class="status-text pending">待处理</span>

              <el-button
                type="danger"
                size="small"
                circle
                @click.stop="emit('remove', image.id)"
              >
                <el-icon :size="14"><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 无图片时显示空状态 -->
    <div v-else class="empty-state">
      <div class="empty-icon">📷</div>
      <p>暂无图片</p>
      <span>请上传图片开始处理</span>
    </div>
  </div>
</template>

<style scoped>
.image-list-wrapper {
  background: white;
  border-radius: 8px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.image-count {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
}

.count-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
}

.image-grid-container {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}

.image-card {
  background: #fafbfc;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s;
  border: 1px solid #eee;
}

.image-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.image-card.status-success {
  border-color: #67c23a;
  background: #f0f9eb;
}

.image-card.status-error {
  border-color: #f56c6c;
  background: #fef0f0;
}

.image-preview {
  position: relative;
  width: 100%;
  height: 120px;
  overflow: hidden;
  cursor: pointer;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.2s;
}

.image-card:hover .image-preview img {
  transform: scale(1.05);
}

.preview-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.4);
  opacity: 0;
  transition: opacity 0.2s;
}

.image-preview:hover .preview-overlay {
  opacity: 1;
}

.preview-overlay span {
  color: white;
  font-size: 12px;
  padding: 4px 10px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
}

.image-status {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.status-success .image-status {
  color: #67c23a;
}

.status-error .image-status {
  color: #f56c6c;
}

.status-processing .image-status {
  color: #409eff;
}

.image-info {
  padding: 8px 10px;
}

.image-name {
  font-size: 12px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 2px;
}

.image-date {
  font-size: 11px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 3px;
}

.image-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  border-top: 1px solid #f0f0f0;
  background: #fff;
}

.status-text {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-text.pending {
  color: #909399;
  background: #f4f4f5;
}

.status-text.error {
  color: #f56c6c;
  background: #fef0f0;
}

/* 空状态 */
.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #909399;
  padding: 40px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 15px;
  margin: 0 0 4px 0;
  color: #606266;
}

.empty-state span {
  font-size: 13px;
}
</style>