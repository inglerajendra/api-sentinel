
import pool from '../config/db.js'
import { performance } from 'node:perf_hooks'

const REQUEST_TIMEOUT_MS = 10000
const DEGRADED_RESPONSE_TIME_MS = 2000

// Check a single monitor endpoint
const checkMonitor = async (monitor) => {
  const startTime = performance.now()

  let statusCode = null
  let responseTimeMs = null
  let isSuccess = false
  let errorMessage = null

  try {
    const response = await fetch(monitor.endpoint, {
      method: monitor.method,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })

    statusCode = response.status
    responseTimeMs = Math.round(performance.now() - startTime)

    isSuccess = response.ok

    if (!isSuccess) {
      errorMessage = `HTTP ${response.status} ${response.statusText}`
    }

    // Release the response body
    await response.body?.cancel()
  } catch (error) {
    responseTimeMs = Math.round(performance.now() - startTime)
    errorMessage = error.message
  }

  // Determine monitor status
  let monitorStatus = 'down'

  if (isSuccess) {
    monitorStatus =
      responseTimeMs > DEGRADED_RESPONSE_TIME_MS
        ? 'degraded'
        : 'operational'
  }

  // Save check result and update monitor
  const dbClient = await pool.connect()

  try {
    await dbClient.query('BEGIN')

    // Save monitoring check history
    await dbClient.query(
      `INSERT INTO monitor_checks
        (monitor_id, status_code, response_time_ms, is_success, error_message)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        monitor.id,
        statusCode,
        responseTimeMs,
        isSuccess,
        errorMessage,
      ]
    )

    // Update monitor status and latest response time
    await dbClient.query(
      `UPDATE monitors
       SET status = $1,
           latest_response_time_ms = $2,
           last_checked_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [monitorStatus, responseTimeMs, monitor.id]
    )

    if (!isSuccess) {
      // Create an incident if no open incident exists
      await dbClient.query(
        `INSERT INTO incidents (monitor_id, status, error_message)
         VALUES ($1, 'open', $2)
         ON CONFLICT (monitor_id) WHERE status = 'open'
         DO NOTHING`,
        [monitor.id, errorMessage]
      )
    } else {
      // Resolve any existing open incident after recovery
      await dbClient.query(
        `UPDATE incidents
         SET status = 'resolved',
             resolved_at = CURRENT_TIMESTAMP
         WHERE monitor_id = $1
         AND status = 'open'`,
        [monitor.id]
      )
    }

    await dbClient.query('COMMIT')

    return {
      monitorId: monitor.id,
      status: monitorStatus,
      statusCode,
      responseTimeMs,
      isSuccess,
      errorMessage,
    }
  } catch (error) {
    await dbClient.query('ROLLBACK')
    throw error
  } finally {
    dbClient.release()
  }
}

export default checkMonitor
