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