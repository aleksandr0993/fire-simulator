<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as d3 from 'd3'
import type { SimulationResult } from '@/simulation/types'
import { SCENARIO_PRESETS } from '@/simulation/presets'

const props = defineProps<{
  scenarios: Array<{ type: string; result: SimulationResult }>
  height?: number
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)

const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']

function draw() {
  if (!containerRef.value || !props.scenarios.length) return

  const width = containerRef.value.clientWidth
  const height = props.height ?? 320
  const margin = { top: 20, right: 120, bottom: 40, left: 70 }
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
  const gridColor = isDark ? '#334155' : '#e2e8f0'

  const allAges = props.scenarios[0].result.yearlyPercentiles.map((d) => d.age)
  const maxY = d3.max(
    props.scenarios.flatMap((s) => s.result.yearlyPercentiles.map((d) => d.p50)),
  ) ?? 0

  const x = d3.scaleLinear().domain(d3.extent(allAges) as [number, number]).range([0, innerWidth])
  const y = d3.scaleLinear().domain([0, maxY * 1.05]).range([innerHeight, 0]).nice()

  g.append('g')
    .attr('transform', `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x).ticks(8))
    .call((sel) => sel.selectAll('text').attr('fill', textColor))
    .call((sel) => sel.selectAll('line').attr('stroke', gridColor))
    .call((sel) => sel.select('.domain').attr('stroke', gridColor))

  g.append('g')
    .call(d3.axisLeft(y).ticks(5).tickFormat((d) => `$${(d as number / 1000).toFixed(0)}K`))
    .call((sel) => sel.selectAll('text').attr('fill', textColor))
    .call((sel) => sel.selectAll('line').attr('stroke', gridColor))
    .call((sel) => sel.select('.domain').attr('stroke', gridColor))

  const line = d3
    .line<{ age: number; p50: number }>()
    .x((d) => x(d.age))
    .y((d) => y(d.p50))
    .curve(d3.curveMonotoneX)

  props.scenarios.forEach((scenario, i) => {
    const preset = SCENARIO_PRESETS.find((p) => p.id === scenario.type)
    const label = preset?.label ?? scenario.type
    const color = colors[i % colors.length]

    g.append('path')
      .datum(scenario.result.yearlyPercentiles)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 2)
      .attr('d', line)

    const ly = 10 + i * 20
    g.append('line').attr('x1', innerWidth + 10).attr('y1', ly).attr('x2', innerWidth + 30).attr('y2', ly).attr('stroke', color).attr('stroke-width', 2)
    g.append('text').attr('x', innerWidth + 35).attr('y', ly + 4).attr('fill', textColor).attr('font-size', 11).text(label)
  })
}

onMounted(() => {
  draw()
  window.addEventListener('resize', draw)
})

onUnmounted(() => {
  window.removeEventListener('resize', draw)
})

watch(() => props.scenarios, draw, { deep: true })

defineExpose({ svgRef })
</script>

<template>
  <div ref="containerRef" class="w-full" />
</template>
