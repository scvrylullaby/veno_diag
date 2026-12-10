import { init, venn } from 'eunoia'
import { toSvg } from 'eunoia/svg'
import { calculate, strains } from './calculation.ts'

const { counts, total, totals } = await calculate('data/genes.xlsx')

await init()
const diagram = venn({ n: strains.length, output: 'regions' })
const svg = toSvg(diagram, { showCounts: true, counts, showLabels: true })
await Deno.mkdir('results', { recursive: true })
await Deno.writeTextFile('results/venn.svg', svg)

const csv =
  [
    `${strains.map(({ column }) => column).join(',')},genes`,
    ...Object.entries(counts).map(([combination, count]) => {
      const labels = combination.split('&')
      return `${strains
        .map(({ label }) => Number(labels.includes(label)))
        .join(',')},${count}`
    })
  ].join('\n') + '\n'
await Deno.writeTextFile('results/intersections.csv', csv)

console.log(`Всего генов: ${total}`)
strains.forEach((strain, i) =>
  console.log(`${strain.label}: ${strain.name} — ${totals[i]}`)
)
console.log(`Общих для четырёх штаммов: ${counts['A&B&C&D']}`)
