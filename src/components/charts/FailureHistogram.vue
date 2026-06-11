<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as d3 from 'd3'
import type { FailureAgeBucket } from '@/simulation/types'

const props = defineProps<{
  data: FailureAgeBucket[]
  height?: number
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)

function draw() {
  if (!containerRef.value) return

  const width = containerRef.value.clientWidth
  const height = props.height ?? 280
  const margin = { top: 20, right: 20, bottom: 50, left: 50 }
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
  const barColor = isDark ? '#f87171' : '#ef4444'

  if (!props.data.length) {
    g.append('text')
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', textColor)
      .text('No failure scenarios in this simulation')
    return
  }

  const x = d3
    .scaleBand()
    .domain(props.data.map((d) => d.ageRange))
    .range([0, innerWidth])
    .padding(0.2)

  const y = d3
    .scaleLinear()
    .domain([0, d3.max(props.data, (d) => d.count) ?? 0])
    .nice()
    .range([innerHeight, 0])

  g.append('g')
    .attr('transform', `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x))
    .call((sel) => sel.selectAll('text').attr('fill', textColor).attr('transform', 'rotate(-25)').style('text-anchor', 'end'))
    .call((sel) => sel.selectAll('line').attr('stroke', gridColor))
    .call((sel) => sel.select('.domain').attr('stroke', gridColor))

  g.append('g')
    .call(d3.axisLeft(y).ticks(5))
    .call((sel) => sel.selectAll('text').attr('fill', textColor))
    .call((sel) => sel.selectAll('line').attr('stroke', gridColor))
    .call((sel) => sel.select('.domain').attr('stroke', gridColor))

  g.selectAll('.bar')
    .data(props.data)
    .enter()
    .append('rect')
    .attr('class', 'bar')
    .attr('x', (d) => x(d.ageRange) ?? 0)
    .attr('y', (d) => y(d.count))
    .attr('width', x.bandwidth())
    .attr('height', (d) => innerHeight - y(d.count))
    .attr('fill', barColor)
    .attr('rx', 4)

  g.append('text')
    .attr('x', innerWidth / 2)
    .attr('y', innerHeight + 45)
    .attr('text-anchor', 'middle')
    .attr('fill', textColor)
    .attr('font-size', 12)
    .text('Failure age range')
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
