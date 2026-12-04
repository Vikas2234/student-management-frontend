
import { useEffect } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchStudents
} from "../redux/slices/studentSlice";

function Dashboard() {
  const dispatch = useDispatch();

  const {
    records,
    status,
    error,
    hasLoaded
  } = useSelector(state => state.students);

  useEffect(() => {
    dispatch(fetchStudents());
  }, [dispatch]);

  const totalCourses = new Set(
    records.map(student =>
      student.course.trim().toLowerCase()
    )
  ).size;

  return (
    <div className="dashboard">
      <header className="header">
        <div>
          <h1>Welcome to Student Management</h1>
          <p>Manage and monitor your student database</p>
        </div>
      </header>

      {error && (
        <p style={{ color: "#dc2626" }}>
          {error}
        </p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px",
          marginBottom: "25px"
        }}
      >
        <section className="form-card">
          <p>Total Students</p>

          <h1 style={{
            color: "#2563eb",
            fontSize: "38px"
          }}>
            {hasLoaded ? records.length : "—"}
          </h1>
        </section>

        <section className="form-card">
          <p>Total Courses</p>

          <h1 style={{
            color: "#16a34a",
            fontSize: "38px"
          }}>
            {hasLoaded ? totalCourses : "—"}
          </h1>
        </section>

        <section className="form-card">
          <p>API Status</p>

          <h2 style={{
            color: error ? "#dc2626" : "#16a34a"
          }}>
            {status === "loading"
              ? "Loading..."
              : status === "saving"
                ? "Updating..."
                : error
                  ? "Request Failed"
                  : hasLoaded
                    ? "Connected"
                    : "Not Checked"}
          </h2>

          <button
            className="edit-btn"
            disabled={status !== "idle"}
            onClick={() => dispatch(fetchStudents())}
          >
            Refresh
          </button>
        </section>
      </div>

      <section className="form-card">
        <h2>Student Management System</h2>

        <p>
          Manage student records using centralized
          Redux state management and MongoDB Atlas.
        </p>

        <Link
          to="/students"
          className="primary-btn"
          style={{
            display: "inline-block",
            padding: "12px 18px",
            borderRadius: "8px",
            textDecoration: "none"
          }}
        >
          Manage Students
        </Link>
      </section>
    </div>
  );
}

export default Dashboard;