# 图片批量时间戳处理工具

一个用于批量给图片添加时间戳水印的 Web 应用。时间戳来源于照片的 EXIF 元数据。

## 功能特点

- 批量上传图片，支持拖拽上传
- 自动读取照片 EXIF 元数据中的拍摄时间
- 自定义时间戳样式（位置、字体、颜色、透明度等）
- 批量处理和下载
- 图片预览支持放大缩小
- MD5 校验防止重复上传
- 纯前端处理，图片不上传服务器

## 技术栈

- Vue 3 + TypeScript
- Vite
- Element Plus
- exifr（EXIF 解析）
- v-viewer（图片预览）
- spark-md5（文件哈希）

## 快速开始

### 环境要求

- Node.js 18+
- npm 或 pnpm

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

启动后访问 http://localhost:5173/

### 构建生产版本

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 部署

### 静态文件部署

构建后生成 `dist` 目录，可部署到任意静态文件服务器：

**Nginx 配置示例：**

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**其他部署方式：**

- Vercel / Netlify：直接上传 `dist` 目录
- GitHub Pages：推送到 `gh-pages` 分支

## 项目结构

```
src/
├── components/        # Vue 组件
│   ├── ImageUploader.vue    # 图片上传
│   ├── ImageList.vue        # 图片列表
│   ├── WatermarkConfig.vue  # 水印配置
│   └── ActionPanel.vue      # 操作面板
├── composables/       # 组合式函数
├── utils/             # 工具函数
│   ├── exif.ts              # EXIF 解析
│   ├── canvas.ts            # Canvas 处理
│   ├── format.ts            # 格式化工具
│   └── hash.ts              # MD5 计算
├── types/             # TypeScript 类型
├── App.vue
└── main.ts
```

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览构建结果 |
| `npm run type-check` | TypeScript 类型检查 |

## License

MIT