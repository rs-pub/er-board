import { readFileSync } from 'node:fs'
import { normalizeSnapshot } from '../src/file-loader.ts'

const input = process.argv[2] ?? new URL('../er_status_board_data.json', import.meta.url)
const data = JSON.parse(readFileSync(input, 'utf8'))
console.log(JSON.stringify(normalizeSnapshot(data), null, 2))
