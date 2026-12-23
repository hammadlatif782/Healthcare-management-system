import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";

const emptyForm = { full_name: "", email: "", password: "", specialization: "", phone: "" };

export default function Doctors() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    api
      .get("/api/doctors")
      .then((res) => setDoctors(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load doctors"));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (doctor) => {
    setEditing(doctor);
    setForm({
      full_name: doctor.user.full_name,
      email: doctor.user.email,
      password: "",
      specialization: doctor.specialization,
      phone: doctor.phone || "",
    });
    setFormError("");
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      if (editing) {
        await api.put(`/api/doctors/${editing.id}`, {
          full_name: form.full_name,
          specialization: form.specialization,
          phone: form.phone,
        });
      } else {
        await api.post("/api/doctors", form);
      }
      setFormOpen(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.detail || "Failed to save doctor");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/doctors/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete doctor");
      setDeleteTarget(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Doctors</h2>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreate}>
            + Add Doctor
          </button>
        )}
      </div>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Specialization</th>
            <th>Phone</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {doctors.map((d) => (
            <tr key={d.id}>
              <td>{d.user.full_name}</td>
              <td>{d.user.email}</td>
              <td>{d.specialization}</td>
              <td>{d.phone || "-"}</td>
              {isAdmin && (
                <td className="actions-cell">
                  <button className="btn btn-small btn-outline" onClick={() => openEdit(d)}>
                    Edit
                  </button>
                  <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(d)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
          {doctors.length === 0 && (
            <tr>
              <td colSpan={isAdmin ? 5 : 4} className="empty-row">
                No doctors found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {formOpen && (
        <Modal title={editing ? "Edit Doctor" : "Add Doctor"} onClose={() => setFormOpen(false)}>
          <form className="modal-form" onSubmit={handleSubmit}>
            {formError && <p className="error">{formError}</p>}
            <label>Full Name</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              disabled={!!editing}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            {!editing && (
              <>
                <label>Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </>
            )}
            <label>Specialization</label>
            <input
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              required
            />
            <label>Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={() => setFormOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editing ? "Save Changes" : "Create Doctor"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message={`Delete Dr. ${deleteTarget.user.full_name}? This will also remove their appointments.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
