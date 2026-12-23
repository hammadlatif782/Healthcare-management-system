import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import ConfirmDialog from "../components/ConfirmDialog";

export default function Prescriptions() {
  const { user } = useAuth();
  const isDoctor = user.role === "doctor";
  const isAdmin = user.role === "admin";

  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [appointmentId, setAppointmentId] = useState("");
  const [notes, setNotes] = useState("");
  const [medicines, setMedicines] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    api
      .get("/api/prescriptions")
      .then((res) => setPrescriptions(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load prescriptions"));
  };

  useEffect(() => {
    load();
    if (isDoctor) {
      api.get("/api/appointments").then((res) => setAppointments(res.data));
    }
  }, [isDoctor]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/api/prescriptions", {
        appointment_id: Number(appointmentId),
        notes,
        medicines,
      });
      setAppointmentId("");
      setNotes("");
      setMedicines("");
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create prescription");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/prescriptions/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete prescription");
      setDeleteTarget(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Prescriptions</h2>
      </div>
      {error && <p className="error">{error}</p>}

      {isDoctor && (
        <form className="inline-form inline-form-wrap" onSubmit={handleCreate}>
          <select value={appointmentId} onChange={(e) => setAppointmentId(e.target.value)} required>
            <option value="">Select appointment</option>
            {appointments.map((a) => (
              <option key={a.id} value={a.id}>
                #{a.id} - {a.patient_name} ({new Date(a.appointment_date).toLocaleDateString()})
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Clinical notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            required
            style={{ flex: 1, minWidth: 200 }}
          />
          <input
            type="text"
            placeholder="Medicines"
            value={medicines}
            onChange={(e) => setMedicines(e.target.value)}
            style={{ flex: 1, minWidth: 200 }}
          />
          <button className="btn btn-primary" type="submit">
            Issue Prescription
          </button>
        </form>
      )}

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Notes</th>
            <th>Medicines</th>
            <th>Date</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {prescriptions.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.patient_name || "-"}</td>
              <td>{p.doctor_name || "-"}</td>
              <td>{p.notes}</td>
              <td>{p.medicines || "-"}</td>
              <td>{new Date(p.created_at).toLocaleDateString()}</td>
              {isAdmin && (
                <td className="actions-cell">
                  <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(p)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
          {prescriptions.length === 0 && (
            <tr>
              <td colSpan={isAdmin ? 7 : 6} className="empty-row">
                No prescriptions found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {deleteTarget && (
        <ConfirmDialog
          message={`Delete prescription #${deleteTarget.id}?`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
