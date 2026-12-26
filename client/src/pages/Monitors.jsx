import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Search,
  X,
  Clock3,
  Globe,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import {
  getMonitors,
  createMonitor,
  updateMonitor,
  deleteMonitor,
} from "../services/monitorService";

const statusStyles = {
  Operational: "bg-emerald-500/10 text-emerald-400",
  Degraded: "bg-amber-500/10 text-amber-400",
  Down: "bg-red-500/10 text-red-400",
  Pending: "bg-slate-500/10 text-slate-400",
};

const standardIntervalOptions = ["1 minute", "5 minutes", "10 minutes"];

const initialFormState = {
  name: "",
  endpoint: "",
  method: "GET",
  interval: "1 minute",
};

const formatInterval = (intervalMinutes) => {
  const minutes = Number(intervalMinutes);

  if (!Number.isInteger(minutes) || minutes <= 0) {
    return "5 minutes";
  }

  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
};

const parseIntervalMinutes = (intervalText) => {
  const minutes = Number.parseInt(intervalText, 10);
  return Number.isInteger(minutes) && minutes > 0 ? minutes : 5;
};

const mapMonitorFromApi = (monitor) => ({
  ...monitor,
  status: "Pending",
  responseTime: "Not checked",
  interval: formatInterval(monitor.interval_minutes),
});

const loadMonitorsFromApi = async () => {
  const data = await getMonitors();
  return Array.isArray(data?.monitors)
    ? data.monitors.map(mapMonitorFromApi)
    : [];
};

const Monitors = () => {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMonitorId, setEditingMonitorId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [monitorToDelete, setMonitorToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const isEditMode = editingMonitorId !== null;

  const fetchMonitors = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const fetchedMonitors = await loadMonitorsFromApi();
      setMonitors(fetchedMonitors);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load monitors. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadInitialMonitors = async () => {
      try {
        const fetchedMonitors = await loadMonitorsFromApi();

        if (!isMounted) {
          return;
        }

        setMonitors(fetchedMonitors);
        setError("");
      } catch (err) {
        if (!isMounted) {
          return;
        }

        setError(
          err.response?.data?.message ||
            "Failed to load monitors. Please try again.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInitialMonitors();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen && !monitorToDelete) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") {
        return;
      }

      if (monitorToDelete && !isDeleting) {
        setMonitorToDelete(null);
        setDeleteError("");
      } else if (isModalOpen && !isSaving) {
        setIsModalOpen(false);
        setEditingMonitorId(null);
        setFormData(initialFormState);
        setFormError("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, monitorToDelete, isSaving, isDeleting]);

  const operationalCount = monitors.filter(
    (monitor) => monitor.status === "Operational",
  ).length;

  const degradedCount = monitors.filter(
    (monitor) => monitor.status === "Degraded",
  ).length;

  const downCount = monitors.filter(
    (monitor) => monitor.status === "Down",
  ).length;

  const filteredMonitors = monitors.filter((monitor) => {
    const search = searchTerm.toLowerCase();

    return (
      monitor.name.toLowerCase().includes(search) ||
      monitor.endpoint.toLowerCase().includes(search)
    );
  });

  const openAddModal = () => {
    setEditingMonitorId(null);
    setFormData(initialFormState);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (monitor) => {
    setEditingMonitorId(monitor.id);
    setFormData({
      name: monitor.name,
      endpoint: monitor.endpoint,
      method: monitor.method,
      interval: monitor.interval,
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) {
      return;
    }

    setIsModalOpen(false);
    setEditingMonitorId(null);
    setFormData(initialFormState);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    if (formError) {
      setFormError("");
    }

    setFormData((currentFormData) => ({
      ...currentFormData,
      [name]: value,
    }));
  };

  const handleSaveMonitor = async (event) => {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    const trimmedName = formData.name.trim();
    const trimmedEndpoint = formData.endpoint.trim();

    if (!trimmedName || !trimmedEndpoint) {
      setFormError("Please enter both a monitor name and an endpoint URL.");
      return;
    }

    const payload = {
      name: trimmedName,
      endpoint: trimmedEndpoint,
      method: formData.method,
      interval_minutes: parseIntervalMinutes(formData.interval),
    };

    setIsSaving(true);
    setFormError("");

    try {
      if (isEditMode) {
        await updateMonitor(editingMonitorId, payload);
      } else {
        await createMonitor(payload);
      }

      setIsModalOpen(false);
      setEditingMonitorId(null);
      setFormData(initialFormState);
      await fetchMonitors();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          (isEditMode
            ? "Failed to update monitor. Please try again."
            : "Failed to create monitor. Please try again."),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const openDeleteDialog = (monitor) => {
    setDeleteError("");
    setMonitorToDelete(monitor);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) {
      return;
    }

    setMonitorToDelete(null);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!monitorToDelete || isDeleting) {
      return;
    }

    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteMonitor(monitorToDelete.id);
      setMonitorToDelete(null);
      await fetchMonitors();
    } catch (err) {
      setDeleteError(
        err.response?.data?.message ||
          "Failed to delete monitor. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">All Monitors</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage and track the health of your API endpoints.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500"
        >
          <Plus size={18} />
          Add Monitor
        </button>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total Monitors</p>
            <Activity className="text-blue-400" size={21} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-white">
            {monitors.length}
          </h2>
          <p className="mt-2 text-sm text-slate-500">Registered endpoints</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Operational</p>
            <CheckCircle2 className="text-emerald-400" size={21} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-white">
            {operationalCount}
          </h2>
          <p className="mt-2 text-sm text-slate-500">Healthy endpoints</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Degraded</p>
            <AlertTriangle className="text-amber-400" size={21} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-white">
            {degradedCount}
          </h2>
          <p className="mt-2 text-sm text-slate-500">Needs attention</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Down</p>
            <X className="text-red-400" size={21} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-white">{downCount}</h2>
          <p className="mt-2 text-sm text-slate-500">Unavailable endpoints</p>
        </div>
      </section>

      {/* Monitors table */}
      <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#172338]">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-white">Monitor List</h2>
            <p className="mt-1 text-sm text-slate-400">
              All your registered API endpoints
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2">
            <Search size={17} className="text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search monitors..."
              aria-label="Search monitors"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500 sm:w-48"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-col justify-between gap-3 border-b border-red-500/20 bg-red-500/10 px-5 py-3 text-sm text-red-400 sm:flex-row sm:items-center"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchMonitors}
              disabled={loading}
              className="self-start rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              Retry
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-800/40 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4 font-medium">Monitor</th>
                <th className="px-5 py-4 font-medium">Method</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Response Time</th>
                <th className="px-5 py-4 font-medium">Check Interval</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {loading && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" />
                      Loading monitors...
                    </span>
                  </td>
                </tr>
              )}

              {!loading &&
                filteredMonitors.map((monitor) => (
                  <tr
                    key={monitor.id}
                    className="transition-colors hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Globe size={19} className="shrink-0 text-blue-400" />
                        <div>
                          <p className="font-medium text-white">
                            {monitor.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {monitor.endpoint}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md bg-slate-700/60 px-2 py-1 text-xs font-medium text-slate-300">
                        {monitor.method}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[monitor.status] || statusStyles.Pending}`}
                      >
                        {monitor.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {monitor.responseTime}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-slate-300">
                        <Clock3 size={15} className="text-slate-500" />
                        {monitor.interval}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(monitor)}
                          aria-label={`Edit ${monitor.name}`}
                          title="Edit monitor"
                          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-700/70 hover:text-blue-400"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openDeleteDialog(monitor)}
                          aria-label={`Delete ${monitor.name}`}
                          title="Delete monitor"
                          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!loading && !error && monitors.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    No monitors yet. Click Add Monitor to register your first API
                    endpoint.
                  </td>
                </tr>
              )}

              {!loading &&
                monitors.length > 0 &&
                filteredMonitors.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-slate-400"
                    >
                      No monitors found.
                    </td>
                  </tr>
                )}

              {!loading && error && monitors.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Unable to load monitors.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Monitor Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="monitor-modal-title"
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#172338] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2
                  id="monitor-modal-title"
                  className="text-lg font-semibold text-white"
                >
                  {isEditMode ? "Edit Monitor" : "Add New Monitor"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {isEditMode
                    ? "Update your monitored API endpoint details."
                    : "Register an API endpoint to monitor."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isSaving}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveMonitor} className="space-y-5">
              <div>
                <label
                  htmlFor="monitor-name"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Monitor Name
                </label>
                <input
                  id="monitor-name"
                  name="name"
                  type="text"
                  required
                  maxLength={60}
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="e.g. Users API"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="monitor-endpoint"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  API Endpoint URL
                </label>
                <input
                  id="monitor-endpoint"
                  name="endpoint"
                  type="url"
                  required
                  value={formData.endpoint}
                  onChange={handleFormChange}
                  placeholder="https://api.example.com/health"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="monitor-method"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    HTTP Method
                  </label>
                  <select
                    id="monitor-method"
                    name="method"
                    value={formData.method}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="monitor-interval"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Check Interval
                  </label>
                  <select
                    id="monitor-interval"
                    name="interval"
                    value={formData.interval}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="1 minute">1 minute</option>
                    <option value="5 minutes">5 minutes</option>
                    <option value="10 minutes">10 minutes</option>
                    {!standardIntervalOptions.includes(formData.interval) &&
                      formData.interval && (
                        <option value={formData.interval}>
                          {formData.interval}
                        </option>
                      )}
                  </select>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-sm text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-700 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving
                    ? isEditMode
                      ? "Saving..."
                      : "Adding..."
                    : isEditMode
                      ? "Save Changes"
                      : "Add Monitor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {monitorToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteDialog();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-monitor-title"
            className="w-full max-w-md rounded-xl border border-slate-700 bg-[#172338] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-red-500/10 p-2.5 text-red-400">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h2
                    id="delete-monitor-title"
                    className="text-lg font-semibold text-white"
                  >
                    Delete Monitor
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Are you sure you want to delete{" "}
                    <span className="font-medium text-white">
                      {monitorToDelete.name}
                    </span>
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDeleteDialog}
                disabled={isDeleting}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 text-xs text-slate-400">
              <p className="font-medium text-slate-300">
                {monitorToDelete.name}
              </p>
              <p className="mt-0.5 truncate text-slate-500">
                {monitorToDelete.endpoint}
              </p>
            </div>

            {deleteError && (
              <p role="alert" className="mt-4 text-sm text-red-400">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-700 pt-5">
              <button
                type="button"
                onClick={closeDeleteDialog}
                disabled={isDeleting}
                className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete Monitor"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Monitors;
