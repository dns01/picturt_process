# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

图片批量时间戳处理应用 - A web application for batch adding timestamp watermarks to images. The timestamps are extracted from image EXIF metadata (original capture date/time).

## Tech Stack

- **Framework**: Vue 3 + TypeScript
- **Build Tool**: Vite
- **UI Library**: Element Plus
- **EXIF Parsing**: exifr
- **File Export**: file-saver, jszip

## Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npm run type-check
```

## Architecture

This is a client-side web application. All image processing happens in the browser - no server uploads required.

### Core Processing Flow
1. **Image Upload** → File API + Drag & Drop
2. **EXIF Extraction** → exifr library reads DateTimeOriginal
3. **Watermark Rendering** → Canvas API draws timestamp on image
4. **Export** → Canvas to Blob, then file-saver triggers download

### Key Directories
- `src/components/` - Vue UI components (ImageUploader, WatermarkConfig, etc.)
- `src/composables/` - Vue composition functions (useExifReader, useWatermark, useImageProcessor)
- `src/utils/` - Pure utility functions (exif parsing, canvas operations, formatting)
- `src/types/` - TypeScript type definitions

### Key Types
- `ImageItem` - Represents a single uploaded image with its EXIF data and processing state
- `WatermarkConfig` - Watermark styling configuration (position, font, color, opacity, etc.)
- `ExportConfig` - Export settings (format, quality, filename pattern)

## Important Notes

- Privacy is a core feature: all processing is client-side only
- EXIF priority: DateTimeOriginal > CreateDate > ModifyDate
- Handle images without EXIF gracefully (show warning, allow manual input)
- For HEIC images, use heic2any library for conversion
- Use `URL.createObjectURL` for previews (better performance than base64)
- Remember to call `URL.revokeObjectURL` to prevent memory leaks