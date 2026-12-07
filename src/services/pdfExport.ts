import { domToCanvas } from 'modern-screenshot'
import { jsPDF } from 'jspdf'

export async function downloadElementAsPDF(element: HTMLElement, rawFilename: string): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready
  }

  const targetWidth = element.offsetWidth || 794
  const targetHeight = element.scrollHeight || 1123

  const canvas = await domToCanvas(element, {
    scale: 2,
    width: targetWidth,
    height: targetHeight,
    backgroundColor: '#ffffff',
    fetch: {
      requestInit: {
        mode: 'cors',
      },
    },
    onCloneEachNode: (node) => {
      if (!(node instanceof HTMLElement)) return
      // Keep explicit dimensions on the root export wrapper, images, and SVGs
      if (node.id === element.id || node.tagName === 'IMG' || node.tagName === 'CANVAS') {
        return
      }
      const cls = typeof node.className === 'string' ? node.className : ''
      const hasExplicitWidth = /\b(?:(?:sm:|md:|lg:)?w-(?:\d+\/\d+|\[\d+[^\]]*\]|\d+(?:\.\d+)?|px|full|auto))\b/.test(cls)
      const hasExplicitHeight = /\b(?:(?:sm:|md:|lg:)?h-(?:\d+(?:\.\d+)?|px|full|screen|auto))\b/.test(cls)

      // Prevent modern-screenshot from freezing shrink-wrapped flex/inline text widths
      // or single-line row heights, which causes premature wrapping & vertical overlap.
      if (!hasExplicitWidth) {
        node.style.removeProperty('width')
        node.style.removeProperty('inline-size')
      }
      if (!hasExplicitHeight) {
        node.style.removeProperty('height')
        node.style.removeProperty('block-size')
      }
    },
  })

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })

  const pageWidthMm = 210
  const pageHeightMm = 297
  const exactPageHeightPx = canvas.width * (pageHeightMm / pageWidthMm)
  const totalPages = Math.max(1, Math.ceil((canvas.height - 6) / exactPageHeightPx))

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const srcY = Math.round(pageIdx * exactPageHeightPx)
    const sliceHeight = Math.min(Math.round(exactPageHeightPx), canvas.height - srcY)

    const pageCanvas = document.createElement('canvas')
    pageCanvas.width = canvas.width
    pageCanvas.height = Math.round(exactPageHeightPx)
    const pageCtx = pageCanvas.getContext('2d')
    if (pageCtx) {
      pageCtx.fillStyle = '#ffffff'
      pageCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
      if (sliceHeight > 0) {
        pageCtx.drawImage(
          canvas,
          0,
          srcY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight
        )
      }
    }

    const imgData = pageCanvas.toDataURL('image/jpeg', 0.97)
    if (pageIdx > 0) {
      pdf.addPage()
    }
    pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST')
  }

  const cleanBase = rawFilename.trim().replace(/[\\/:*?"<>|]/g, '_') || 'My_CV'
  const finalName = cleanBase.toLowerCase().endsWith('.pdf') ? cleanBase : `${cleanBase}.pdf`
  pdf.save(finalName)
}
