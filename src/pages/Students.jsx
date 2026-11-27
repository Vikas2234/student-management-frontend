
import { useEffect, useState } from "react";

import {
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent
} from "../services/studentApi";

import "../App.css";

function Students() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);

  const studentsPerPage = 5;

  useEffect(() => {
    const controller = new AbortController();

    async function loadStudents() {
      try {
        const data = await getStudents(controller.signal);

        if (!controller.signal.aborted) {
          setStudents(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadStudents();

    return () => controller.abort();
  }, [reload]);

  function reloadRecords() {
    setError("");
    setLoading(true);
    setReload((previous) => previous + 1);
  }

  function resetForm() {
    setName("");
    setCourse("");
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving || loading) return;

    setError("");
    setMessage("");

    if (!name.trim() || !course.trim()) {
      setError("Name and course are required");
      return;
    }

    setSaving(true);

    const studentData = {
      name: name.trim(),
      course: course.trim()
    };

    try {
      if (editingId) {
        const result = await updateStudent(
          editingId,
          studentData
        );

        setStudents((previous) =>
          previous.map((student) =>
            student._id === editingId
              ? result.student
              : student
          )
        );

        setMessage("Student updated successfully");
      } else {
        const result = await addStudent(studentData);

        setStudents((previous) => [
          result.student,
          ...previous
        ]);

        setPage(1);
        setSearch("");
        setMessage("Student added successfully");
      }

      resetForm();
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

  async function handleDelete(id) {
    if (saving || loading) return;

    if (!window.confirm("Delete this student?")) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await deleteStudent(id);

      setStudents((previous) =>
        previous.filter((student) => student._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      setMessage("Student deleted successfully");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const filteredStudents = students.filter((student) => {
    const keyword = search.trim().toLowerCase();

    return (
      student.name.toLowerCase().includes(keyword) ||
      student.course.toLowerCase().includes(keyword)
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / studentsPerPage)
  );

  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * studentsPerPage;

  const currentStudents = filteredStudents.slice(
    startIndex,
    startIndex + studentsPerPage
  );

  return (
    <div className="dashboard">
      <header className="header">
        <div>
          <h1>Student Management Dashboard</h1>
          <p>Manage students and their courses securely</p>
        </div>

        <span className="total">
          Total Students: {students.length}
        </span>
      </header>

      {error && (
        <div
          role="alert"
          style={{
            background: "#fee2e2",
            color: "#b91c1c",
            padding: "15px",
            borderRadius: "8px",
            marginBottom: "20px"
          }}
        >
          {error}

          <button
            className="edit-btn"
            style={{ marginLeft: "15px" }}
            onClick={reloadRecords}
            disabled={loading || saving}
          >
            Retry
          </button>
        </div>
      )}

      {message && (
        <div
          role="status"
          style={{
            background: "#dcfce7",
            color: "#15803d",
            padding: "15px",
            borderRadius: "8px",
            marginBottom: "20px"
          }}
        >
          {message}
        </div>
      )}

      <div className="content">
        <section className="form-card">
          <h2>{editingId ? "Edit Student" : "Add Student"}</h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="student-name">Student Name</label>

            <input
              id="student-name"
              type="text"
              placeholder="Enter student name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={saving || loading}
              required
            />

            <label htmlFor="student-course">Course</label>

            <input
              id="student-course"
              type="text"
              placeholder="Enter course name"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              disabled={saving || loading}
              required
            />

            <button
              type="submit"
              className="primary-btn"
              disabled={saving || loading}
            >
              {saving
                ? "Processing..."
                : editingId
                  ? "Update Student"
                  : "Add Student"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
              >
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
              aria-label="Search students"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <p>Matching Records: {filteredStudents.length}</p>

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
                ) : currentStudents.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="empty">
                      {error
                        ? "Unable to load records"
                        : "No students found"}
                    </td>
                  </tr>
                ) : (
                  currentStudents.map((student, index) => (
                    <tr key={student._id}>
                      <td>{startIndex + index + 1}</td>
                      <td>{student.name}</td>
                      <td>{student.course}</td>
                      <td>
                        <button
                          className="edit-btn"
                          disabled={saving}
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          disabled={saving}
                          onClick={() =>
                            handleDelete(student._id)
                          }
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {filteredStudents.length > studentsPerPage && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "15px",
                marginTop: "25px"
              }}
            >
              <button
                className="edit-btn"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Previous
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                className="edit-btn"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Students;
