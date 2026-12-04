
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { useDispatch } from "react-redux";

import {
  loginUser,
  logoutUser,
  getCurrentUser
} from "../services/authApi";

import {
  clearStudentState
} from "../redux/slices/studentSlice";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const dispatch = useDispatch();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        const currentUser = await getCurrentUser(
          controller.signal
        );

        if (!controller.signal.aborted) {
          if (!currentUser) {
            dispatch(clearStudentState());
          }

          setUser(currentUser);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSessionError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    function handleUnauthorized() {
      dispatch(clearStudentState());
      setUser(null);
    }

    window.addEventListener(
      "auth:unauthorized",
      handleUnauthorized
    );

    checkSession();

    return () => {
      controller.abort();

      window.removeEventListener(
        "auth:unauthorized",
        handleUnauthorized
      );
    };
  }, [retry, dispatch]);

  function retrySession() {
    setSessionError("");
    setLoading(true);
    setRetry(previous => previous + 1);
  }

  async function login(credentials) {
    const result = await loginUser(credentials);

    dispatch(clearStudentState());
    setUser(result.user);

    return result;
  }

  async function logout() {
    await logoutUser();

    dispatch(clearStudentState());
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        retrySession,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
