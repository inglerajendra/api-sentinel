
import pool from '../config/db.js'
import checkMonitor from './monitorCheckService.js'

const POLL_INTERVAL_MS = 15000

// Unique PostgreSQL advisory lock key
const LOCK_KEY_1 = 20261228
const LOCK_KEY_2 = 1

let schedulerTimer = null
let isRunning = false

// Find and check monitors that are due
const runDueChecks = async () => {
  if (isRunning) {
    return
  }

  isRunning = true

  let lockClient = null
  let lockAcquired = false

  try {
    // Acquire a PostgreSQL advisory lock
    lockClient = await pool.connect()

    const lockResult = await lockClient.query(
      'SELECT pg_try_advisory_lock($1, $2) AS acquired',
      [LOCK_KEY_1, LOCK_KEY_2]
    )

    lockAcquired = lockResult.rows[0].acquired

    if (!lockAcquired) {
      return
    }

    const result = await pool.query(`
      SELECT
        id,
        name,
        endpoint,
        method,
        interval_minutes,
        last_checked_at
      FROM monitors
      WHERE
        last_checked_at IS NULL
        OR last_checked_at <=
          CURRENT_TIMESTAMP - (interval_minutes * INTERVAL '1 minute')
      ORDER BY last_checked_at ASC NULLS FIRST
    `)

    for (const monitor of result.rows) {
      try {
        const checkResult = await checkMonitor(monitor)

        console.log(
          `[Monitor Check] ${monitor.name}: ${checkResult.status} (${checkResult.responseTimeMs} ms)`
        )
      } catch (error) {
        console.error(
          `[Monitor Check Error] ${monitor.name}:`,
          error.message
        )
      }
    }
  } catch (error) {
    console.error('[Scheduler Error]:', error.message)
  } finally {
    // Release the advisory lock
    if (lockClient) {
      try {
        if (lockAcquired) {
          await lockClient.query(
            'SELECT pg_advisory_unlock($1, $2)',
            [LOCK_KEY_1, LOCK_KEY_2]
          )
        }
      } catch (error) {
        console.error('[Scheduler Lock Error]:', error.message)
      } finally {
        lockClient.release()
      }
    }

    isRunning = false
  }
}

// Start automatic monitoring
const startMonitorScheduler = () => {
  if (schedulerTimer) {
    console.log('Monitor scheduler is already running.')
    return
  }

  console.log('Monitor scheduler started.')

  runDueChecks()

  schedulerTimer = setInterval(() => {
    runDueChecks()
  }, POLL_INTERVAL_MS)
}

export default startMonitorScheduler
