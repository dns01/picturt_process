import exifr from 'exifr'

/**
 * 从文件中提取EXIF日期
 * @param file 图片文件
 * @returns 拍摄日期或null
 */
export async function extractExifDate(file: File): Promise<Date | null> {
  try {
    const exif = await exifr.parse(file, { pick: ['DateTimeOriginal', 'CreateDate', 'ModifyDate'] })

    if (exif?.DateTimeOriginal) {
      return exif.DateTimeOriginal instanceof Date
        ? exif.DateTimeOriginal
        : parseExifDate(exif.DateTimeOriginal)
    }

    if (exif?.CreateDate) {
      return exif.CreateDate instanceof Date
        ? exif.CreateDate
        : parseExifDate(exif.CreateDate)
    }

    if (exif?.ModifyDate) {
      return exif.ModifyDate instanceof Date
        ? exif.ModifyDate
        : parseExifDate(exif.ModifyDate)
    }

    return null
  } catch {
    return null
  }
}

/**
 * 解析EXIF日期字符串
 * EXIF日期格式通常是 "YYYY:MM:DD HH:mm:ss"
 */
function parseExifDate(dateStr: string | number[]): Date | null {
  if (dateStr instanceof Date) return dateStr

  if (Array.isArray(dateStr)) {
    // 某些EXIF数据是数组格式
    const [year, month, day, hour, minute, second] = dateStr
    return new Date(year, month - 1, day, hour, minute, second)
  }

  if (typeof dateStr === 'string') {
    // 处理 "YYYY:MM:DD HH:mm:ss" 格式
    const normalized = dateStr.replace(/:/g, '-').replace(/-/g, (match, offset) => {
      // 只替换前两个日期部分的冒号
      if (offset < 10) return '-'
      return match
    })

    const parsed = new Date(normalized)
    if (!isNaN(parsed.getTime())) {
      return parsed
    }

    // 尝试直接解析
    const direct = new Date(dateStr)
    if (!isNaN(direct.getTime())) {
      return direct
    }
  }

  return null
}

/**
 * 获取文件修改时间作为备选
 */
export function getFileModifiedDate(file: File): Date {
  return new Date(file.lastModified)
}