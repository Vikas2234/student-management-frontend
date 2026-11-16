
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3000/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchStudents() {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Unable to fetch students");
    }

    return await response.json();
  }

  useEffect(() => {
    let active = true;

    async function loadStudents() {
      try {
        const data = await fetchStudents();

        if (active) {
          setStudents(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadStudents();

    return () => {
      active = false;
    };
  }, []);

  async function refreshStudents() {
    const data = await fetchStudents();
    setStudents(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !course.trim()) {
      setError("Please enter both name and course");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const isEditing = editingId !== null;

      const url = isEditing
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name.trim(),
          course: course.trim()
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Request failed");
      }

      await refreshStudents();

      setName("");
      setCourse("");
      setEditingId(null);

      setMessage(
        isEditing
          ? "Student updated successfully"
          : "Student added successfully"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(student) {
    setName(student.name);
    setCourse(student.course);
    setEditingId(student._id);
    setError("");
    setMessage("");
  }

  function handleCancel() {
    setName("");
    setCourse("");
    setEditingId(null);
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Delete failed");
      }

      await refreshStudents();

      if (editingId === id) {
        handleCancel();
      }

      setMessage("Student deleted successfully");
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredStudents = students.filter((student) => {
    const keyword = search.toLowerCase();

    return (
      student.name.toLowerCase().includes(keyword) ||
      student.course.toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="dashboard">
      <header className="header">
        <div>
          <h1>Student Management Dashboard</h1>
          <p>Manage students and their courses in one place</p>
        </div>

        <span className="total">
          Total Students: {students.length}
        </span>
      </header>

      {error && (
        <p style={{ color: "#dc2626", marginBottom: 20 }}>
          {error}
        </p>
      )}

      {message && (
        <p style={{ color: "#15803d", marginBottom: 20 }}>
          {message}
        </p>
      )}

      <div className="content">
        <section className="form-card">
          <h2>
            {editingId !== null ? "Edit Student" : "Add Student"}
          </h2>

          <form onSubmit={handleSubmit}>
            <label>Student Name</label>

            <input
              type="text"
              placeholder="Enter student name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Course</label>

            <input
              type="text"
              placeholder="Enter course name"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              required
            />

            <button
              type="submit"
              className="primary-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Student"
                  : "Add Student"}
            </button>

            {editingId !== null && (
              <button type="button" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="table-card">
          <div className="table-header">
            <h2>Student Records</h2>

            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="empty">
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length > 0 ? (
                  filteredStudents.map((student, index) => (
                    <tr key={student._id}>
                      <td>{index + 1}</td>
                      <td>{student.name}</td>
                      <td>{student.course}</td>
                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="empty">
                      No students found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
