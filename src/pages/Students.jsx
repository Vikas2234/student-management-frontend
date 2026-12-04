
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import {
  fetchStudents,
  createStudent,
  editStudent,
  removeStudent,
  clearFeedback
} from "../redux/slices/studentSlice";

import "../App.css";

function Students() {
  const dispatch = useDispatch();

  const {
    records: students,
    status,
    error,
    message,
    hasLoaded
  } = useSelector(state => state.students);

  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [page, setPage] = useState(1);
  const [formError, setFormError] = useState("");

  const studentsPerPage = 5;

  const loading = status === "loading";
  const saving = status === "saving";
  const busy = loading || saving;

  useEffect(() => {
    dispatch(fetchStudents());
  }, [dispatch]);

  function resetForm() {
    setName("");
    setCourse("");
    setEditingId(null);
    setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (busy || !hasLoaded) return;

    setFormError("");
    dispatch(clearFeedback());

    if (!name.trim() || !course.trim()) {
      setFormError("Name and course are required");
      return;
    }

    const student = {
      name: name.trim(),
      course: course.trim()
    };

    if (editingId) {
      const result = await dispatch(
        editStudent({
          id: editingId,
          student
        })
      );

      if (editStudent.fulfilled.match(result)) {
        resetForm();
      }
    } else {
      const result = await dispatch(
        createStudent(student)
      );

      if (createStudent.fulfilled.match(result)) {
        resetForm();
        setSearch("");
        setPage(1);
      }
    }
  }

  function handleEdit(student) {
    setName(student.name);
    setCourse(student.course);
    setEditingId(student._id);
    setFormError("");
    dispatch(clearFeedback());
  }

  async function handleDelete(id) {
    if (busy) return;

    if (!window.confirm("Delete this student?")) {
      return;
    }

    const result = await dispatch(removeStudent(id));

    if (
      removeStudent.fulfilled.match(result) &&
      editingId === id
    ) {
      resetForm();
    }
  }

  const filteredStudents = students.filter(student => {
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
          <p>Powered by Redux Toolkit</p>
        </div>

        <span className="total">
          Total Students: {hasLoaded ? students.length : "—"}
        </span>
      </header>

      {(error || formError) && (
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
          {formError || error}

          {error && (
            <button
              className="edit-btn"
              style={{ marginLeft: "15px" }}
              onClick={() => dispatch(fetchStudents())}
              disabled={busy}
            >
              Reload Records
            </button>
          )}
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
          <h2>
            {editingId ? "Edit Student" : "Add Student"}
          </h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="student-name">
              Student Name
            </label>

            <input
              id="student-name"
              type="text"
              placeholder="Enter student name"
              value={name}
              onChange={e => setName(e.target.value)}
              disabled={busy}
              required
            />

            <label htmlFor="student-course">
              Course
            </label>

            <input
              id="student-course"
              type="text"
              placeholder="Enter course name"
              value={course}
              onChange={e => setCourse(e.target.value)}
              disabled={busy}
              required
            />

            <button
              type="submit"
              className="primary-btn"
              disabled={busy || !hasLoaded}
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
                disabled={busy}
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
              onChange={e => {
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
                      {!hasLoaded && error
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
                          disabled={busy}
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          disabled={busy}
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

          {totalPages > 1 && (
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