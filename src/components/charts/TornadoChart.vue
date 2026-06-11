<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as d3 from 'd3'
import type { SensitivityResult } from '@/simulation/sensitivity'

const props = defineProps<{
  data: SensitivityResult[]
  height?: number
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)

function draw() {
  if (!containerRef.value || !props.data.length) return

  const width = containerRef.value.clientWidth
  const height = props.height ?? 320
  const margin = { top: 20, right: 30, bottom: 20, left: 140 }
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  d3.select(containerRef.value).selectAll('svg').remove()

  const svg = d3
    .select(containerRef.value)
    .append('svg')
    .attr('width', width)
    .attr('height', height)

  svgRef.value = svg.node()

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  const isDark = document.documentElement.classList.contains('dark')
  const textColor = isDark ? '#94a3b8' : '#64748b'
  const lowColor = isDark ? '#f87171' : '#ef4444'
  const highColor = isDark ? '#34d399' : '#10b981'

  const maxDelta = d3.max(props.data, (d) => Math.max(Math.abs(d.lowDelta), Math.abs(d.highDelta))) ?? 0.1

  const y = d3
    .scaleBand()
    .domain(props.data.map((d) => d.label))
    .range([0, innerHeight])
    .padding(0.3)

  const x = d3.scaleLinear().domain([-maxDelta * 1.2, maxDelta * 1.2]).range([0, innerWidth])

  const zeroX = x(0)

  g.append('line')
    .attr('x1', zeroX)
    .attr('x2', zeroX)
    .attr('y1', 0)
    .attr('y2', innerHeight)
    .attr('stroke', isDark ? '#475569' : '#cbd5e1')
    .attr('stroke-dasharray', '4')

  props.data.forEach((d) => {
    const yPos = y(d.label) ?? 0
    const barHeight = y.bandwidth()

    if (d.lowDelta < 0) {
      g.append('rect')
        .attr('x', x(d.lowDelta))
        .attr('y', yPos)
        .attr('width', zeroX - x(d.lowDelta))
        .attr('height', barHeight)
        .attr('fill', lowColor)
        .attr('rx', 3)
    } else if (d.lowDelta > 0) {
      g.append('rect')
        .attr('x', zeroX)
        .attr('y', yPos)
        .attr('width', x(d.lowDelta) - zeroX)
        .attr('height', barHeight)
        .attr('fill', highColor)
        .attr('rx', 3)
    }

    if (d.highDelta > 0) {
      g.append('rect')
        .attr('x', zeroX)
        .attr('y', yPos)
        .attr('width', x(d.highDelta) - zeroX)
        .attr('height', barHeight)
        .attr('fill', highColor)
        .attr('opacity', 0.7)
        .attr('rx', 3)
    } else if (d.highDelta < 0) {
      g.append('rect')
        .attr('x', x(d.highDelta))
        .attr('y', yPos)
        .attr('width', zeroX - x(d.highDelta))
        .attr('height', barHeight)
        .attr('fill', lowColor)
        .attr('opacity', 0.7)
        .attr('rx', 3)
    }

    g.append('text')
      .attr('x', -8)
      .attr('y', yPos + barHeight / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', 'end')
      .attr('fill', textColor)
      .attr('font-size', 11)
      .text(d.label)
  })

  g.append('text')
    .attr('x', innerWidth / 2)
    .attr('y', -5)
    .attr('text-anchor', 'middle')
    .attr('fill', textColor)
    .attr('font-size', 11)
    .text('Change in success probability')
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
