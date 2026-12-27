
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pool from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import authMiddleware from './middleware/authMiddleware.js'
import monitorRoutes from './routes/monitorRoutes.js'
import startMonitorScheduler from './services/monitorScheduler.js'

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

//Routes
app.use('/api/auth', authRoutes)
app.use('/api/monitors', monitorRoutes)

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API Sentinel server is running!',
  })
})

app.get('/api/auth/me', authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authentication successful',
    userId: req.user.userId,
  })
})

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    const result = await pool.query(`
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
  ORDER BY table_name
`)

console.log('Database tables:', result.rows)
    console.log('PostgreSQL database connected successfully')

    startMonitorScheduler()

    app.listen(PORT, () => {
      console.log(`API Sentinel server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Database connection failed:', error.message)
    process.exit(1)
  }
}

startServer()
