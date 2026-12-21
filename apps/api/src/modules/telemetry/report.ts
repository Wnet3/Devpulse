// What the usage data says: npm run telemetry:report [-- <days>]. Prints tables, changes nothing.
import { loadDatabaseConfig } from '../../config'
import { createPool } from '../../database'
import { reportQueries } from './report.queries'

const days = Number(process.argv[2] ?? 0)
if (!Number.isInteger(days) || days < 0) {
  console.error('Usage: npm run telemetry:report [-- <days>]   (no number = since the beginning)')
  process.exit(1)
}

async function main() {
  const pool = createPool(loadDatabaseConfig(process.env))
  try {
    console.log(days === 0 ? 'Usage since the beginning' : `Usage over the last ${days} days`)
    for (const { title, sql } of reportQueries) {
      const result = await pool.query(sql, [days])
      console.log(`\n${title}`)
      if (result.rows.length === 0) console.log('  (nothing yet)')
      else console.table(result.rows)
    }
  } finally {
    await pool.end()
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
