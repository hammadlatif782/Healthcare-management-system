import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status}</span>;
}

export default function Appointments() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const isDoctor = user.role === "doctor";

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ doctor_id: "", appointment_date: "", reason: "", status: "pending" });
  const [editError, setEditError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAppointments = () => {
    api
      .get("/api/appointments")
      .then((res) => setAppointments(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load appointments"));
  };

  useEffect(() => {
    loadAppointments();
    if (user.role === "patient" || user.role === "admin") {
      api.get("/api/doctors").then((res) => setDoctors(res.data));
    }
  }, [user.role]);

  const handleBook = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/api/appointments", {
        doctor_id: Number(doctorId),
        appointment_date: date,
        reason,
      });
      setDoctorId("");
      setDate("");
      setReason("");
      loadAppointments();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to book appointment");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/api/appointments/${id}/status`, { status });
      loadAppointments();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update status");
    }
  };

  const openEdit = (appt) => {
    setEditing(appt);
    setEditForm({
      doctor_id: String(appt.doctor_id),
      appointment_date: appt.appointment_date.slice(0, 16),
      reason: appt.reason || "",
      status: appt.status,
    });
    setEditError("");
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError("");
    try {
      await api.put(`/api/appointments/${editing.id}`, {
        doctor_id: Number(editForm.doctor_id),
        appointment_date: editForm.appointment_date,
        reason: editForm.reason,
        status: editForm.status,
      });
      setEditing(null);
      loadAppointments();
    } catch (err) {
      setEditError(err.response?.data?.detail || "Failed to update appointment");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/appointments/${deleteTarget.id}`);
      setDeleteTarget(null);
      loadAppointments();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete appointment");
      setDeleteTarget(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Appointments</h2>
      </div>
      {error && <p className="error">{error}</p>}

      {user.role === "patient" && (
        <form className="inline-form" onSubmit={handleBook}>
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">Select doctor</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.user.full_name} ({d.specialization})
              </option>
            ))}
          </select>
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            Book Appointment
          </button>
        </form>
      )}

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Reason</th>
            <th>Status</th>
            {(isDoctor || isAdmin) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{a.patient_name || "-"}</td>
              <td>{a.doctor_name || "-"}</td>
              <td>{new Date(a.appointment_date).toLocaleString()}</td>
              <td>{a.reason || "-"}</td>
              <td>
                <StatusBadge status={a.status} />
              </td>
              {isDoctor && !isAdmin && (
                <td>
                  <select value={a.status} onChange={(e) => handleStatusChange(a.id, e.target.value)}>
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="completed">completed</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </td>
              )}
              {isAdmin && (
                <td className="actions-cell">
                  <button className="btn btn-small btn-outline" onClick={() => openEdit(a)}>
                    Edit
                  </button>
                  <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(a)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
          {appointments.length === 0 && (
            <tr>
              <td colSpan={7} className="empty-row">
                No appointments found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {editing && (
        <Modal title={`Edit Appointment #${editing.id}`} onClose={() => setEditing(null)}>
          <form className="modal-form" onSubmit={handleEditSubmit}>
            {editError && <p className="error">{editError}</p>}
            <label>Doctor</label>
            <select
              value={editForm.doctor_id}
              onChange={(e) => setEditForm({ ...editForm, doctor_id: e.target.value })}
              required
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.user.full_name} ({d.specialization})
                </option>
              ))}
            </select>
            <label>Date &amp; Time</label>
            <input
              type="datetime-local"
              value={editForm.appointment_date}
              onChange={(e) => setEditForm({ ...editForm, appointment_date: e.target.value })}
              required
            />
            <label>Reason</label>
            <input
              value={editForm.reason}
              onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
            />
            <label>Status</label>
            <select
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
            >
              <option value="pending">pending</option>
              <option value="confirmed">confirmed</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message={`Delete appointment #${deleteTarget.id}? This will also remove its prescription, if any.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
