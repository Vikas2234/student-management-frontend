
import { configureStore } from "@reduxjs/toolkit";

import counterReducer from "./slices/counterSlice";
import studentReducer from "./slices/studentSlice";

const store = configureStore({
  reducer: {
    counter: counterReducer,
    students: studentReducer
  }
});

export default store;