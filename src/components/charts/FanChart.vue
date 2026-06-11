<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as d3 from 'd3'
import type { YearlyPercentiles } from '@/simulation/types'
import { formatCurrency } from '@/utils/formatters'

const props = defineProps<{
  data: YearlyPercentiles[]
  currency?: string
  height?: number
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)

function draw() {
  if (!containerRef.value || !props.data.length) return

  const width = containerRef.value.clientWidth
  const height = props.height ?? 360
  const margin = { top: 20, right: 20, bottom: 40, left: 70 }
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  d3.select(containerRef.value).selectAll('svg').remove()

  const svg = d3
    .select(containerRef.value)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('class', 'fan-chart')

  svgRef.value = svg.node()

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  const isDark = document.documentElement.classList.contains('dark')
  const textColor = isDark ? '#94a3b8' : '#64748b'
  const gridColor = isDark ? '#334155' : '#e2e8f0'
  const lineColor = isDark ? '#60a5fa' : '#3b82f6'
  const bandColors = isDark
    ? ['#1e3a5f', '#1e40af', '#2563eb']
  : ['#dbeafe', '#bfdbfe', '#93c5fd']

  const x = d3
    .scaleLinear()
    .domain(d3.extent(props.data, (d) => d.age) as [number, number])
    .range([0, innerWidth])

  const maxY = d3.max(props.data, (d) => d.p90) ?? 0
  const y = d3.scaleLinear().domain([0, maxY * 1.05]).range([innerHeight, 0]).nice()

  g.append('g')
    .attr('transform', `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x).ticks(10))
    .call((sel) => sel.selectAll('text').attr('fill', textColor))
    .call((sel) => sel.selectAll('line').attr('stroke', gridColor))
    .call((sel) => sel.select('.domain').attr('stroke', gridColor))

  g.append('g')
    .call(d3.axisLeft(y).ticks(6).tickFormat((d) => formatCurrency(d as number, 'USD', true)))
    .call((sel) => sel.selectAll('text').attr('fill', textColor))
    .call((sel) => sel.selectAll('line').attr('stroke', gridColor))
    .call((sel) => sel.select('.domain').attr('stroke', gridColor))

  g.append('text')
    .attr('x', innerWidth / 2)
    .attr('y', innerHeight + 35)
    .attr('text-anchor', 'middle')
    .attr('fill', textColor)
    .attr('font-size', 12)
    .text('Age')

  const area = d3.area<YearlyPercentiles>()
    .x((d) => x(d.age))
    .y0((d) => y(d.p10))
    .y1((d) => y(d.p90))
    .curve(d3.curveMonotoneX)

  const area25 = d3.area<YearlyPercentiles>()
    .x((d) => x(d.age))
    .y0((d) => y(d.p25))
    .y1((d) => y(d.p75))
    .curve(d3.curveMonotoneX)

  g.append('path').datum(props.data).attr('fill', bandColors[0]).attr('d', area)
  g.append('path').datum(props.data).attr('fill', bandColors[1]).attr('d', area25)

  const line = d3
    .line<YearlyPercentiles>()
    .x((d) => x(d.age))
    .y((d) => y(d.p50))
    .curve(d3.curveMonotoneX)

  g.append('path')
    .datum(props.data)
    .attr('fill', 'none')
    .attr('stroke', lineColor)
    .attr('stroke-width', 2.5)
    .attr('d', line)

  const legend = [
    { label: 'P10–P90', color: bandColors[0] },
    { label: 'P25–P75', color: bandColors[1] },
    { label: 'P50 (median)', color: lineColor },
  ]

  legend.forEach((item, i) => {
    const lx = innerWidth - 120
    const ly = 10 + i * 18
    g.append('rect').attr('x', lx).attr('y', ly).attr('width', 12).attr('height', 12).attr('fill', item.color)
    g.append('text').attr('x', lx + 18).attr('y', ly + 10).attr('fill', textColor).attr('font-size', 11).text(item.label)
  })
}

onMounted(() => {
  draw()
  window.addEventListener('resize', draw)
})

onUnmounted(() => {
  window.removeEventListener('resize', draw)
})

watch(() => props.data, draw, { deep: true })

defineExpose({ svgRef })
</script>

<template>
  <div ref="containerRef" class="w-full" />
</template>
