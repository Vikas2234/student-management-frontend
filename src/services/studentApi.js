
const API_URL = "http://localhost:3000/api/students";

async function request(path = "", options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include"
  });

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    window.dispatchEvent(
      new Event("auth:unauthorized")
    );

    throw new Error("Session expired. Please log in again");
  }

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed: ${response.status}`
    );
  }

  return data;
}

export function getStudents(signal) {
  return request("", { signal });
}

export function addStudent(student) {
  return request("", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(student)
  });
}

export function updateStudent(id, student) {
  return request(`/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(student)
  });
}

export function deleteStudent(id) {
  return request(`/${id}`, {
    method: "DELETE"
  });
}
