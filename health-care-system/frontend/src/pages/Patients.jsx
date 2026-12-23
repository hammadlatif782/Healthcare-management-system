import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";

const emptyForm = { full_name: "", gender: "", phone: "", address: "", medical_history: "" };

export default function Patients() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [patients, setPatients] = useState([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    api
      .get("/api/patients")
      .then((res) => setPatients(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load patients"));
  };

  useEffect(load, []);

  const openEdit = (patient) => {
    setEditing(patient);
    setForm({
      full_name: patient.user.full_name,
      gender: patient.gender || "",
      phone: patient.phone || "",
      address: patient.address || "",
      medical_history: patient.medical_history || "",
    });
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      await api.put(`/api/patients/${editing.id}`, form);
      setEditing(null);
      load();
    } catch (err) {
      setFormError(err.response?.data?.detail || "Failed to update patient");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/patients/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete patient");
      setDeleteTarget(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Patients</h2>
      </div>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Gender</th>
            <th>Phone</th>
            <th>Address</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id}>
              <td>{p.user.full_name}</td>
              <td>{p.gender || "-"}</td>
              <td>{p.phone || "-"}</td>
              <td>{p.address || "-"}</td>
              {isAdmin && (
                <td className="actions-cell">
                  <button className="btn btn-small btn-outline" onClick={() => openEdit(p)}>
                    Edit
                  </button>
                  <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(p)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
          {patients.length === 0 && (
            <tr>
              <td colSpan={isAdmin ? 5 : 4} className="empty-row">
                No patients found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {editing && (
        <Modal title="Edit Patient" onClose={() => setEditing(null)} width={480}>
          <form className="modal-form" onSubmit={handleSubmit}>
            {formError && <p className="error">{formError}</p>}
            <label>Full Name</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
            <label>Gender</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <label>Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <label>Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <label>Medical History</label>
            <textarea
              rows={3}
              value={form.medical_history}
              onChange={(e) => setForm({ ...form, medical_history: e.target.value })}
            />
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
          message={`Delete patient ${deleteTarget.user.full_name}? This will also remove their appointments and prescriptions.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
