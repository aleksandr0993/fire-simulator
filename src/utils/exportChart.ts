const WATERMARK_TEXT = 'Educational simulation, not financial advice'

export async function exportChartAsPng(
  svgElement: SVGSVGElement,
  filename = 'fire-simulation-chart.png',
): Promise<void> {
  const svgData = new XMLSerializer().serializeToString(svgElement)
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  const img = new Image()
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    URL.revokeObjectURL(url)
    throw new Error('Could not create canvas context')
  }

  const width = svgElement.clientWidth || 800
  const height = svgElement.clientHeight || 400
  canvas.width = width
  canvas.height = height + 30

  await new Promise<void>((resolve, reject) => {
    img.onload = () => {
      ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#0f172a' : '#f8fafc'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, width, height)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '11px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(WATERMARK_TEXT, width / 2, height + 20)

      URL.revokeObjectURL(url)
      resolve()
    }
    img.onerror = reject
    img.src = url
  })

  canvas.toBlob((blob) => {
    if (!blob) return
    const link = document.createElement('a')
    link.download = filename
    link.href = URL.createObjectURL(blob)
    link.click()
    URL.revokeObjectURL(link.href)
  }, 'image/png')
}

export { WATERMARK_TEXT }
