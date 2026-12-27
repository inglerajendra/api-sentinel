import express from 'express'
import { createMonitor, getMonitors, getMonitorById, updateMonitor, deleteMonitor, getDashboardStats, getResponseTimeHistory,   } from '../controllers/monitorController.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// Create a new monitor (Protected route)
router.post('/', authMiddleware, createMonitor)

// Get all monitors of logged-in user
router.get('/', authMiddleware, getMonitors)

// Get dashboard statistics of logged-in user
router.get('/dashboard/stats', authMiddleware, getDashboardStats)

// Get response time history of logged-in user's monitors
router.get('/dashboard/response-time', authMiddleware, getResponseTimeHistory)

// Get a single monitor by ID
router.get('/:id', authMiddleware, getMonitorById) 

// Update a monitor
router.put('/:id', authMiddleware, updateMonitor)

// Delete a monitor
router.delete('/:id', authMiddleware, deleteMonitor)

export default router