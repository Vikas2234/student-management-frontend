
import { Link } from "react-router";

function Dashboard() {
  return (
    <div className="dashboard">
      <header className="header">
        <div>
          <h1>Welcome to Student Management</h1>
          <p>Manage and organize student information</p>
        </div>
      </header>

      <section className="form-card">
        <h2>Student Management System</h2>

        <p>
          Add new students, update course information,
          search records and manage your database.
        </p>

        <Link to="/students">
          <button className="primary-btn">
            Manage Students
          </button>
        </Link>
      </section>
    </div>
  );
}

export default Dashboard;