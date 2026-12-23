import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/admin/stats")
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load stats"));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading stats...</p>;

  return (
    <>
      <div className="stat-grid">
        <StatCard label="Total Doctors" value={stats.total_doctors} icon="🩺" color="blue" />
        <StatCard label="Total Patients" value={stats.total_patients} icon="🧑‍⚕️" color="purple" />
        <StatCard label="Total Appointments" value={stats.total_appointments} icon="📅" color="teal" />
        <StatCard label="Total Prescriptions" value={stats.total_prescriptions} icon="💊" color="pink" />
      </div>
      <h3 className="section-heading">Appointment Breakdown</h3>
      <div className="stat-grid">
        <StatCard label="Pending" value={stats.pending_appointments} icon="⏳" color="amber" />
        <StatCard label="Confirmed" value={stats.confirmed_appointments} icon="✅" color="blue" />
        <StatCard label="Completed" value={stats.completed_appointments} icon="🏁" color="teal" />
        <StatCard label="Cancelled" value={stats.cancelled_appointments} icon="🚫" color="red" />
      </div>
    </>
  );
}

function RoleDashboard({ role }) {
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/api/appointments"), api.get("/api/prescriptions")])
      .then(([a, p]) => {
        setAppointments(a.data);
        setPrescriptions(p.data);
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load dashboard data"));
  }, []);

  if (error) return <p className="error">{error}</p>;

  const pending = appointments.filter((a) => a.status === "pending").length;
  const confirmed = appointments.filter((a) => a.status === "confirmed").length;
  const completed = appointments.filter((a) => a.status === "completed").length;

  return (
    <>
      <div className="stat-grid">
        <StatCard label="Total Appointments" value={appointments.length} icon="📅" color="teal" />
        <StatCard label="Pending" value={pending} icon="⏳" color="amber" />
        <StatCard
          label={role === "doctor" ? "Confirmed" : "Confirmed / Completed"}
          value={role === "doctor" ? confirmed : confirmed + completed}
          icon="✅"
          color="blue"
        />
        <StatCard label={role === "doctor" ? "Prescriptions Issued" : "My Prescriptions"} value={prescriptions.length} icon="💊" color="pink" />
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Welcome back, {user.full_name.split(" ")[0]}</h2>
          <p className="muted">Here&apos;s what&apos;s happening in your healthcare system today.</p>
        </div>
      </div>

      {user.role === "admin" ? <AdminDashboard /> : <RoleDashboard role={user.role} />}

      <h3 className="section-heading">Quick Actions</h3>
      <div className="quick-actions">
        <button className="btn btn-primary" onClick={() => navigate("/appointments")}>
          View Appointments
        </button>
        {user.role === "patient" && (
          <button className="btn btn-outline" onClick={() => navigate("/doctors")}>
            Browse Doctors
          </button>
        )}
        {user.role === "admin" && (
          <button className="btn btn-outline" onClick={() => navigate("/doctors")}>
            Manage Doctors
          </button>
        )}
        <button className="btn btn-outline" onClick={() => navigate("/prescriptions")}>
          View Prescriptions
        </button>
      </div>
    </div>
  );
}
