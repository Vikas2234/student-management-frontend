
import {
  createSlice,
  createAsyncThunk,
  isAnyOf
} from "@reduxjs/toolkit";

import {
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent
} from "../../services/studentApi";

const initialState = {
  records: [],
  status: "idle",
  error: "",
  message: "",
  hasLoaded: false,
  requestId: null
};

const canRequest = (_, { getState }) => {
  return getState().students.status === "idle";
};

export const fetchStudents = createAsyncThunk(
  "students/fetchStudents",
  async () => {
    const data = await getStudents();

    if (!Array.isArray(data)) {
      throw new Error("Invalid student records");
    }

    return data;
  },
  { condition: canRequest }
);

export const createStudent = createAsyncThunk(
  "students/createStudent",
  async (student) => {
    const response = await addStudent(student);
    return response.student;
  },
  { condition: canRequest }
);

export const editStudent = createAsyncThunk(
  "students/editStudent",
  async ({ id, student }) => {
    const response = await updateStudent(id, student);
    return response.student;
  },
  { condition: canRequest }
);

export const removeStudent = createAsyncThunk(
  "students/removeStudent",
  async (id) => {
    await deleteStudent(id);
    return id;
  },
  { condition: canRequest }
);

const studentSlice = createSlice({
  name: "students",
  initialState,

  reducers: {
    clearFeedback: (state) => {
      state.error = "";
      state.message = "";
    },

    clearStudentState: () => initialState
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;

        state.records = action.payload;
        state.hasLoaded = true;
        state.status = "idle";
        state.requestId = null;
      })

      .addCase(createStudent.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;

        state.records.unshift(action.payload);
        state.status = "idle";
        state.requestId = null;
        state.message = "Student added successfully";
      })

      .addCase(editStudent.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;

        const index = state.records.findIndex(
          student => student._id === action.payload._id
        );

        if (index !== -1) {
          state.records[index] = action.payload;
        }

        state.status = "idle";
        state.requestId = null;
        state.message = "Student updated successfully";
      })

      .addCase(removeStudent.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;

        state.records = state.records.filter(
          student => student._id !== action.payload
        );

        state.status = "idle";
        state.requestId = null;
        state.message = "Student deleted successfully";
      })

      .addMatcher(
        isAnyOf(
          fetchStudents.pending,
          createStudent.pending,
          editStudent.pending,
          removeStudent.pending
        ),
        (state, action) => {
          state.status = fetchStudents.pending.match(action)
            ? "loading"
            : "saving";

          state.requestId = action.meta.requestId;
          state.error = "";
          state.message = "";
        }
      )

      .addMatcher(
        isAnyOf(
          fetchStudents.rejected,
          createStudent.rejected,
          editStudent.rejected,
          removeStudent.rejected
        ),
        (state, action) => {
          if (state.requestId !== action.meta.requestId) return;

          state.status = "idle";
          state.requestId = null;
          state.error =
            action.error.message || "Something went wrong";
        }
      );
  }
});

export const {
  clearFeedback,
  clearStudentState
} = studentSlice.actions;

export default studentSlice.reducer;