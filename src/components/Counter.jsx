
import { useSelector, useDispatch } from "react-redux";

import {
  increment,
  decrement,
  incrementByAmount,
  reset
} from "../redux/slices/counterSlice";

function Counter() {
  const sum = useSelector((state) => state.counter.sum);
  const dispatch = useDispatch();

  return (
    <section
      className="form-card"
      style={{ marginTop: "25px" }}
    >
      <h2>Redux State Management</h2>

      <p>Current Global State</p>

      <h1 style={{ fontSize: "42px", color: "#2563eb" }}>
        {sum}
      </h1>

      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap"
        }}
      >
        <button
          className="edit-btn"
          onClick={() => dispatch(increment())}
        >
          Add 100
        </button>

        <button
          className="delete-btn"
          onClick={() => dispatch(decrement())}
        >
          Subtract 100
        </button>

        <button
          className="edit-btn"
          onClick={() => dispatch(incrementByAmount(500))}
        >
          Add 500
        </button>

        <button onClick={() => dispatch(reset())}>
          Reset
        </button>
      </div>
    </section>
  );
}

export default Counter;
