
import api from './api'

// Get all monitors
export const getMonitors = async () => {
  const response = await api.get('/monitors')
  return response.data
}

// Get monitor by ID
export const getMonitorById = async (id) => {
  const response = await api.get(`/monitors/${id}`)
  return response.data
}

// Create monitor
export const createMonitor = async (monitorData) => {
  const response = await api.post('/monitors', monitorData)
  return response.data
}

// Update monitor
export const updateMonitor = async (id, monitorData) => {
  const response = await api.put(`/monitors/${id}`, monitorData)
  return response.data
}

// Delete monitor
export const deleteMonitor = async (id) => {
  const response = await api.delete(`/monitors/${id}`)
  return response.data
}
