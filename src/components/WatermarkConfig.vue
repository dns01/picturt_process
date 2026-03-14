<script setup lang="ts">
import { computed } from 'vue'
import type { WatermarkConfig, ExportConfig } from '@/types'
import { formatDate } from '@/utils'

const props = defineProps<{
  config: WatermarkConfig
  exportConfig: ExportConfig
}>()

const emit = defineEmits<{
  (e: 'update:config', value: WatermarkConfig): void
  (e: 'update:exportConfig', value: ExportConfig): void
}>()

const positionOptions = [
  { label: '左上角', value: 'topLeft' },
  { label: '右上角', value: 'topRight' },
  { label: '左下角', value: 'bottomLeft' },
  { label: '右下角', value: 'bottomRight' },
  { label: '居中', value: 'center' }
]

const fontFamilyOptions = [
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: '微软雅黑', value: 'Microsoft YaHei, sans-serif' },
  { label: '黑体', value: 'SimHei, sans-serif' },
  { label: 'Times', value: 'Times New Roman, serif' },
  { label: 'Courier', value: 'Courier New, monospace' }
]

const dateFormatOptions = [
  { label: 'YYYY-MM-DD HH:mm:ss', value: 'YYYY-MM-DD HH:mm:ss' },
  { label: 'YYYY/MM/DD HH:mm', value: 'YYYY/MM/DD HH:mm' },
  { label: 'YYYY年MM月DD日', value: 'YYYY年MM月DD日' }
]

const fileNamePatternOptions = [
  { label: '原名_时间戳', value: 'original_timestamp' },
  { label: '仅时间戳', value: 'timestamp' },
  { label: '保持原名', value: 'original' }
]

function updateConfig<K extends keyof WatermarkConfig>(key: K, value: WatermarkConfig[K]) {
  emit('update:config', { ...props.config, [key]: value })
}

function updateExportConfig<K extends keyof ExportConfig>(key: K, value: ExportConfig[K]) {
  emit('update:exportConfig', { ...props.exportConfig, [key]: value })
}

// 预览相关
const sampleDate = new Date(2024, 2, 14, 15, 30, 0)

const previewTimestamp = computed(() => {
  return formatDate(sampleDate, props.config.dateFormat)
})

const previewPosition = computed(() => {
  const positions = {
    topLeft: { top: '16px', left: '16px' },
    topRight: { top: '16px', right: '16px' },
    bottomLeft: { bottom: '16px', left: '16px' },
    bottomRight: { bottom: '16px', right: '16px' },
    center: { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
  }
  return positions[props.config.position]
})

const previewFontSize = computed(() => {
  return Math.round(props.config.fontSize * 0.5)
})
</script>

<template>
  <div class="config-panel">
    <!-- 预览区域 -->
    <div class="config-section preview-section">
      <div class="section-title">效果预览</div>
      <div class="preview-container">
        <div class="preview-image">
          <!-- 模拟照片背景 -->
          <div class="photo-bg">
            <div class="sky"></div>
            <div class="ground"></div>
            <div class="sun"></div>
            <div class="mountain"></div>
          </div>
          <!-- 时间戳预览 -->
          <div
            class="timestamp-preview"
            :style="{
              ...previewPosition,
              fontSize: `${previewFontSize}px`,
              fontFamily: config.fontFamily,
              color: config.color,
              opacity: config.opacity,
              textShadow: config.shadow
                ? `${config.shadowBlur * 0.5}px ${config.shadowBlur * 0.5}px ${config.shadowBlur * 0.6}px ${config.shadowColor}`
                : 'none'
            }"
          >
            {{ previewTimestamp }}
          </div>
        </div>
      </div>
    </div>

    <!-- 水印设置 -->
    <div class="config-section watermark-section">
      <div class="section-title">水印设置</div>

      <div class="config-grid">
        <div class="config-item">
          <label>时间格式</label>
          <el-select
            :model-value="config.dateFormat"
            @update:model-value="updateConfig('dateFormat', $event)"
            size="small"
            allow-create
            filterable
          >
            <el-option
              v-for="opt in dateFormatOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </div>

        <div class="config-item">
          <label>水印位置</label>
          <el-select
            :model-value="config.position"
            @update:model-value="updateConfig('position', $event)"
            size="small"
          >
            <el-option
              v-for="opt in positionOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </div>

        <div class="config-item">
          <label>字体</label>
          <el-select
            :model-value="config.fontFamily"
            @update:model-value="updateConfig('fontFamily', $event)"
            size="small"
          >
            <el-option
              v-for="opt in fontFamilyOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </div>

        <div class="config-item">
          <label>字体大小</label>
          <el-input-number
            :model-value="config.fontSize"
            @update:model-value="updateConfig('fontSize', $event)"
            :min="12"
            :max="72"
            size="small"
            controls-position="right"
          />
        </div>

        <div class="config-item">
          <label>字体颜色</label>
          <div class="color-row">
            <el-color-picker
              :model-value="config.color"
              @update:model-value="updateConfig('color', $event)"
              size="small"
              show-alpha
            />
            <span class="color-value">{{ config.color }}</span>
          </div>
        </div>

        <div class="config-item">
          <label>透明度</label>
          <el-slider
            :model-value="config.opacity"
            @update:model-value="updateConfig('opacity', $event)"
            :min="0"
            :max="1"
            :step="0.1"
            size="small"
          />
        </div>

        <div class="config-item inline">
          <el-checkbox
            :model-value="config.shadow"
            @update:model-value="updateConfig('shadow', $event)"
          >
            添加阴影
          </el-checkbox>
        </div>

        <div class="config-item" v-if="config.shadow">
          <label>阴影颜色</label>
          <el-color-picker
            :model-value="config.shadowColor"
            @update:model-value="updateConfig('shadowColor', $event)"
            size="small"
            show-alpha
          />
        </div>
      </div>
    </div>

    <!-- 导出设置 -->
    <div class="config-section export-section">
      <div class="section-title">导出设置</div>

      <div class="config-grid">
        <div class="config-item inline">
          <label>格式</label>
          <el-radio-group
            :model-value="exportConfig.format"
            @update:model-value="updateExportConfig('format', $event)"
            size="small"
          >
            <el-radio-button value="jpeg">JPEG</el-radio-button>
            <el-radio-button value="png">PNG</el-radio-button>
          </el-radio-group>
        </div>

        <div class="config-item" v-if="exportConfig.format === 'jpeg'">
          <label>图片质量</label>
          <el-slider
            :model-value="exportConfig.quality"
            @update:model-value="updateExportConfig('quality', $event)"
            :min="0.5"
            :max="1"
            :step="0.05"
            size="small"
          />
        </div>

        <div class="config-item">
          <label>文件命名</label>
          <el-select
            :model-value="exportConfig.fileNamePattern"
            @update:model-value="updateExportConfig('fileNamePattern', $event)"
            size="small"
          >
            <el-option
              v-for="opt in fileNamePatternOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.config-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.config-section {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  padding: 10px 14px;
  color: white;
}

.preview-section .section-title {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.watermark-section .section-title {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.export-section .section-title {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

/* 预览区域 */
.preview-container {
  padding: 12px;
}

.preview-image {
  width: 100%;
  height: 120px;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
}

/* 模拟照片背景 */
.photo-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.photo-bg .sky {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, #87CEEB 0%, #E0F6FF 70%);
}

.photo-bg .ground {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 40%;
  background: linear-gradient(180deg, #90EE90 0%, #228B22 100%);
}

.photo-bg .sun {
  position: absolute;
  top: 15px;
  right: 25px;
  width: 24px;
  height: 24px;
  background: radial-gradient(circle, #FFD700 0%, #FFA500 100%);
  border-radius: 50%;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.6);
}

.photo-bg .mountain {
  position: absolute;
  bottom: 35%;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 60px solid transparent;
  border-right: 60px solid transparent;
  border-bottom: 50px solid #6B8E23;
}

.timestamp-preview {
  position: absolute;
  white-space: nowrap;
  font-weight: 500;
  z-index: 1;
}

.config-grid {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.config-item.inline {
  flex-direction: row;
  align-items: center;
  gap: 10px;
}

.config-item label {
  font-size: 12px;
  color: #606266;
}

.config-item :deep(.el-select),
.config-item :deep(.el-input-number) {
  width: 100%;
}

.color-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-value {
  font-size: 12px;
  color: #909399;
  font-family: monospace;
}

.config-item :deep(.el-slider) {
  margin: 4px 0;
}
</style>