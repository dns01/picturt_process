# 图片批量时间戳处理应用 - 技术方案文档

## 1. 项目概述

### 1.1 项目目标
构建一个应用程序，能够批量给图片添加时间戳水印。时间戳信息来源于照片的EXIF元数据（拍摄时间）。

### 1.2 核心功能
- 批量导入图片（支持常见格式：JPG、PNG、HEIC等）
- 自动读取照片EXIF元数据中的拍摄时间
- 在图片上添加可自定义的时间戳水印
- 支持水印位置、字体、颜色、大小等自定义配置
- 批量导出处理后的图片

### 1.3 技术选型建议

**推荐方案：Web应用（客户端处理）**

| 方案 | 优点 | 缺点 |
|------|------|------|
| Web应用（客户端处理） | 无需安装、跨平台、隐私友好（数据不上传服务器）、部署简单 | 大文件处理性能受限、浏览器兼容性需考虑 |
| 桌面应用（Electron/Tauri） | 性能好、本地文件系统访问、离线可用 | 需要安装、跨平台打包复杂 |

**选型理由：**
1. 隐私保护：所有图片处理在浏览器本地完成，无需上传服务器
2. 跨平台：一次开发，Windows/macOS/Linux均可使用
3. 部署简单：静态托管即可，无需后端服务器
4. 开发效率：现代前端框架生态成熟，开发速度快

---

## 2. 技术架构

### 2.1 技术栈

```
前端框架：Vue 3 + TypeScript
UI组件库：Element Plus
构建工具：Vite
EXIF解析：exif-js / exifr
图片处理：Canvas API / Fabric.js
图片导出：file-saver
```

### 2.2 项目结构

```
picture_process/
├── src/
│   ├── components/          # UI组件
│   │   ├── ImageUploader.vue      # 图片上传组件
│   │   ├── ImagePreview.vue       # 图片预览组件
│   │   ├── WatermarkConfig.vue    # 水印配置面板
│   │   └── ExportPanel.vue        # 导出面板
│   ├── composables/         # 组合式函数
│   │   ├── useExifReader.ts       # EXIF读取逻辑
│   │   ├── useWatermark.ts        # 水印处理逻辑
│   │   └── useImageProcessor.ts   # 图片批量处理逻辑
│   ├── utils/               # 工具函数
│   │   ├── exif.ts               # EXIF解析工具
│   │   ├── canvas.ts             # Canvas操作工具
│   │   └── format.ts             # 格式化工具
│   ├── types/               # TypeScript类型定义
│   │   └── index.ts
│   ├── App.vue
│   └── main.ts
├── public/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

### 2.3 核心流程

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  图片上传   │ -> │ EXIF解析    │ -> │ 水印渲染    │ -> │ 图片导出    │
│  (多文件)   │    │ (提取时间)  │    │ (Canvas)    │    │ (批量下载)  │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

---

## 3. 功能模块详细设计

### 3.1 图片上传模块

**功能：**
- 支持拖拽上传和点击上传
- 支持多文件批量选择
- 文件类型校验（JPG、PNG、HEIC、WEBP等）
- 文件大小限制提示

**技术实现：**
- 使用HTML5 File API
- 拖拽使用dragover/drop事件
- 文件读取使用FileReader

### 3.2 EXIF解析模块

**功能：**
- 解析图片EXIF元数据
- 提取拍摄时间（DateTimeOriginal）
- 处理无EXIF数据的情况

**技术实现：**
```typescript
// 核心依赖：exifr库
import exifr from 'exifr'

async function getExifDate(file: File): Promise<Date | null> {
  try {
    const exif = await exifr.parse(file)
    return exif?.DateTimeOriginal || exif?.CreateDate || null
  } catch {
    return null
  }
}
```

**关键EXIF字段：**
- `DateTimeOriginal`: 原始拍摄时间（优先）
- `CreateDate`: 创建时间（备选）
- `ModifyDate`: 修改时间（最后备选）

### 3.3 水印渲染模块

**功能：**
- 在图片上绘制时间戳文字
- 支持自定义位置（左上/右上/左下/右下/居中）
- 支持自定义字体、大小、颜色
- 支持透明度设置
- 支持阴影/描边效果

**技术实现：**
```typescript
// Canvas绘制核心逻辑
function drawWatermark(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  timestamp: string,
  config: WatermarkConfig
) {
  const ctx = canvas.getContext('2d')!

  // 绘制原图
  ctx.drawImage(image, 0, 0)

  // 配置文字样式
  ctx.font = `${config.fontSize}px ${config.fontFamily}`
  ctx.fillStyle = config.color
  ctx.globalAlpha = config.opacity

  // 计算位置
  const position = calculatePosition(canvas, config)

  // 绘制阴影（可选）
  if (config.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.5)'
    ctx.shadowBlur = 4
  }

  // 绘制文字
  ctx.fillText(timestamp, position.x, position.y)
}
```

### 3.4 导出模块

**功能：**
- 单张图片预览和下载
- 批量导出（打包下载或逐个下载）
- 支持选择输出格式（JPG/PNG）和质量
- 支持文件命名规则

**技术实现：**
- Canvas toDataURL/toBlob 转换
- JSZip 打包批量下载
- file-saver 触发下载

---

## 4. 数据模型

```typescript
// 图片项
interface ImageItem {
  id: string
  file: File
  preview: string        // 预览URL (URL.createObjectURL)
  exifDate: Date | null  // EXIF拍摄时间
  formattedDate: string   // 格式化后的时间字符串
  processed: boolean      // 是否已处理
  error?: string          // 错误信息
}

// 水印配置
interface WatermarkConfig {
  position: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' | 'center'
  fontSize: number
  fontFamily: string
  color: string
  opacity: number
  shadow: boolean
  dateFormat: string      // 时间格式化模板
  offsetX: number
  offsetY: number
}

// 导出配置
interface ExportConfig {
  format: 'jpeg' | 'png'
  quality: number         // 0-1
  fileNamePattern: string // 'original_timestamp' | 'timestamp' | 'original'
}
```

---

## 5. UI设计要点

### 5.1 页面布局

```
┌────────────────────────────────────────────────────────┐
│  图片批量时间戳处理工具                                  │
├────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────┐   │
│ │                                                  │   │
│ │              拖拽或点击上传图片                    │   │
│ │                                                  │   │
│ └──────────────────────────────────────────────────┘   │
├────────────────────────────────────────────────────────┤
│ 水印配置                                                │
│ ┌──────────────────────────────────────────────────┐   │
│ │ 时间格式: [____________] 字体大小: [____]         │   │
│ │ 位置: [下拉选择] 颜色: [颜色选择器]                │   │
│ │ 透明度: [滑块] □ 添加阴影                         │   │
│ └──────────────────────────────────────────────────┘   │
├────────────────────────────────────────────────────────┤
│ 图片列表                                                │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                    │
│ │ 预览 │ │ 预览 │ │ 预览 │ │ 预览 │                    │
│ │ 时间 │ │ 时间 │ │ 时间 │ │ 时间 │                    │
│ └──────┘ └──────┘ └──────┘ └──────┘                    │
├────────────────────────────────────────────────────────┤
│ [批量处理] [全部下载] [清空列表]                         │
└────────────────────────────────────────────────────────┘
```

### 5.2 交互流程

1. 用户上传图片 -> 显示图片列表和预览
2. 自动解析EXIF -> 显示提取的时间信息
3. 用户配置水印样式 -> 实时预览效果
4. 点击批量处理 -> 处理所有图片
5. 点击下载 -> 保存处理后的图片

---

## 6. 性能优化

### 6.1 大文件处理
- 使用 `URL.createObjectURL` 替代 `FileReader.readAsDataURL` 创建预览
- 分片处理超大图片
- 使用 Web Worker 进行后台处理

### 6.2 批量处理
- 限制并发处理数量
- 显示处理进度条
- 支持取消处理

### 6.3 内存管理
- 及时释放 `URL.revokeObjectURL`
- 处理完成后清理 Canvas 引用

---

## 7. 兼容性考虑

### 7.1 浏览器兼容性
- 目标浏览器：Chrome 80+、Firefox 75+、Safari 13+、Edge 80+
- Canvas API：广泛支持
- File API：广泛支持
- HEIC格式：需要额外库支持（heic2any）

### 7.2 EXIF兼容性
- JPEG：完整支持
- PNG：部分支持（PNG不含标准EXIF）
- HEIC：需要转换后读取
- WebP：有限支持

---

## 8. 开发计划

### Phase 1: 基础功能（MVP）
- [ ] 项目初始化和基础结构
- [ ] 图片上传组件
- [ ] EXIF解析功能
- [ ] 基础水印绘制
- [ ] 单张图片下载

### Phase 2: 功能完善
- [ ] 批量处理功能
- [ ] 水印配置面板
- [ ] 实时预览
- [ ] 批量下载

### Phase 3: 优化增强
- [ ] 性能优化
- [ ] HEIC格式支持
- [ ] 更多水印样式
- [ ] 自定义字体

---

## 9. 依赖清单

```json
{
  "dependencies": {
    "vue": "^3.4.0",
    "element-plus": "^2.5.0",
    "exifr": "^7.1.3",
    "file-saver": "^2.0.5",
    "jszip": "^3.10.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "typescript": "^5.3.0",
    "@vitejs/plugin-vue": "^5.0.0"
  }
}
```

---

## 10. 总结

本技术方案采用 **Vue 3 + TypeScript + Vite** 构建 Web 应用，利用现代浏览器的能力实现客户端图片处理，确保用户隐私的同时提供良好的使用体验。核心功能包括：

1. 批量图片上传与管理
2. EXIF元数据解析提取拍摄时间
3. 可自定义的时间戳水印
4. 批量处理与导出

该方案具有良好的扩展性，后续可轻松添加更多水印样式、滤镜效果等功能。