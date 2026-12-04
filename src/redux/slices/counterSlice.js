
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  sum: 1000
};

const counterSlice = createSlice({
  name: "counter",
  initialState,

  reducers: {
    increment: (state) => {
      state.sum += 100;
    },

    decrement: (state) => {
      state.sum -= 100;
    },

    incrementByAmount: (state, action) => {
      state.sum += action.payload;
    },

    reset: (state) => {
      state.sum = 1000;
    }
  }
});

export const {
  increment,
  decrement,
  incrementByAmount,
  reset
} = counterSlice.actions;

export default counterSlice.reducer;
