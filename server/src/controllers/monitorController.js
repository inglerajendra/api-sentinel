import pool from '../config/db.js'


export const createMonitor = async (req, res) => {
  try {
    const {
      name,
      endpoint,
      method,
      interval_minutes,
    } = req.body

    // Validate required fields
    if (
      typeof name !== 'string' ||
      typeof endpoint !== 'string' ||
      typeof method !== 'string' ||
      !name.trim() ||
      !endpoint.trim() ||
      !method.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, endpoint and method are required',
      })
    }

    // Validate HTTP method
    const normalizedMethod = method.trim().toUpperCase()
    const allowedMethods = ['GET', 'POST', 'PUT', 'DELETE']

    if (!allowedMethods.includes(normalizedMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid HTTP method',
      })
    }

    // Validate interval
    const interval = interval_minutes ?? 5

    if (
      !Number.isInteger(interval) ||
      interval <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Interval must be a positive integer',
      })
    }

    // Validate endpoint URL
    let parsedUrl

    try {
      parsedUrl = new URL(endpoint.trim())
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Invalid endpoint URL',
      })
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        success: false,
        message: 'Only HTTP and HTTPS endpoints are allowed',
      })
    }

    // Create monitor for logged-in user
    const result = await pool.query(
      `INSERT INTO monitors
        (user_id, name, endpoint, method, interval_minutes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        req.user.userId,
        name.trim(),
        parsedUrl.toString(),
        normalizedMethod,
        interval,
      ]
    )

    return res.status(201).json({
      success: true,
      message: 'Monitor created successfully',
      monitor: result.rows[0],
    })
  } catch (error) {
    console.error('Create monitor error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
}


export const getMonitors = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM monitors
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.userId]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      monitors: result.rows,
    })
  } catch (error) {
    console.error('Get monitors error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
}

export const getMonitorById = async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `SELECT *
       FROM monitors
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Monitor not found',
      })
    }

    return res.status(200).json({
      success: true,
      monitor: result.rows[0],
    })
  } catch (error) {
    console.error('Get monitor error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
}



export const updateMonitor = async (req, res) => {
  try {
    const { id } = req.params
    const { name, endpoint, method, interval_minutes } = req.body

    // Validate name
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Monitor name cannot be empty',
        })
      }
    }

    // Validate endpoint
    let normalizedEndpoint = endpoint

    if (endpoint !== undefined) {
      if (typeof endpoint !== 'string' || !endpoint.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Invalid endpoint URL',
        })
      }

      try {
        const parsedUrl = new URL(endpoint.trim())

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          return res.status(400).json({
            success: false,
            message: 'Only HTTP and HTTPS endpoints are allowed',
          })
        }

        normalizedEndpoint = parsedUrl.toString()
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'Invalid endpoint URL',
        })
      }
    }

    // Validate HTTP method
    let normalizedMethod = method

    if (method !== undefined) {
      if (typeof method !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Invalid HTTP method',
        })
      }

      normalizedMethod = method.trim().toUpperCase()

      const allowedMethods = ['GET', 'POST', 'PUT', 'DELETE']

      if (!allowedMethods.includes(normalizedMethod)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid HTTP method',
        })
      }
    }

    // Validate interval
    if (
      interval_minutes !== undefined &&
      (!Number.isInteger(interval_minutes) || interval_minutes <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Interval must be a positive integer',
      })
    }

    const result = await pool.query(
      `UPDATE monitors
       SET
         name = COALESCE($1, name),
         endpoint = COALESCE($2, endpoint),
         method = COALESCE($3, method),
         interval_minutes = COALESCE($4, interval_minutes)
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [
        name !== undefined ? name.trim() : null,
        normalizedEndpoint ?? null,
        normalizedMethod ?? null,
        interval_minutes ?? null,
        id,
        req.user.userId,
      ]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Monitor not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Monitor updated successfully',
      monitor: result.rows[0],
    })
  } catch (error) {
    console.error('Update monitor error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
}



export const deleteMonitor = async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `DELETE FROM monitors
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Monitor not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Monitor deleted successfully',
    })
  } catch (error) {
    console.error('Delete monitor error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
}


export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.userId

    // Get monitor statistics
    const statsResult = await pool.query(
      `SELECT
         COUNT(*) AS total_monitors,
         COUNT(*) FILTER (WHERE status = 'operational') AS operational_monitors,
         COUNT(*) FILTER (WHERE status = 'degraded') AS degraded_monitors,
         COUNT(*) FILTER (WHERE status = 'down') AS down_monitors,
         COUNT(*) FILTER (WHERE status = 'pending') AS pending_monitors,
         ROUND(AVG(latest_response_time_ms)) AS average_response_time
       FROM monitors
       WHERE user_id = $1`,
      [userId]
    )

    // Get open incidents count
    const incidentsCountResult = await pool.query(
      `SELECT COUNT(*) AS open_incidents
       FROM incidents i
       JOIN monitors m ON m.id = i.monitor_id
       WHERE m.user_id = $1
       AND i.status = 'open'`,
      [userId]
    )

    // Get 5 most recent incidents
    const recentIncidentsResult = await pool.query(
      `SELECT
         i.id,
         m.name AS monitor_name,
         i.status,
         i.error_message,
         i.started_at,
         i.resolved_at
       FROM incidents i
       JOIN monitors m ON m.id = i.monitor_id
       WHERE m.user_id = $1
       ORDER BY i.started_at DESC
       LIMIT 5`,
      [userId]
    )

    const stats = statsResult.rows[0]

    return res.status(200).json({
      success: true,
      stats: {
        totalMonitors: Number(stats.total_monitors),
        operationalMonitors: Number(stats.operational_monitors),
        degradedMonitors: Number(stats.degraded_monitors),
        downMonitors: Number(stats.down_monitors),
        pendingMonitors: Number(stats.pending_monitors),
        averageResponseTime: Number(stats.average_response_time) || 0,
        openIncidents: Number(incidentsCountResult.rows[0].open_incidents),
      },
      recentIncidents: recentIncidentsResult.rows,
    })
  } catch (error) {
    console.error('Get dashboard stats error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
}



export const getResponseTimeHistory = async (req, res) => {
  try {
    const userId = req.user.userId

    const result = await pool.query(
      `SELECT
         DATE_TRUNC('hour', mc.checked_at) AS time,
         ROUND(AVG(mc.response_time_ms)) AS average_response_time
       FROM monitor_checks mc
       JOIN monitors m ON m.id = mc.monitor_id
       WHERE m.user_id = $1
         AND mc.checked_at >= CURRENT_TIMESTAMP - INTERVAL '8 hours'
         AND mc.is_success = true
         AND mc.response_time_ms IS NOT NULL
       GROUP BY DATE_TRUNC('hour', mc.checked_at)
       ORDER BY time ASC`,
      [userId]
    )

    return res.status(200).json({
      success: true,
      responseTimeHistory: result.rows.map((row) => ({
        time: new Date(row.time).toISOString(),
        responseTime: Number(row.average_response_time),
      })),
    })
  } catch (error) {
    console.error('Get response time history error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
}
