
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  loginUser,
  logoutUser,
  getCurrentUser
} from "../services/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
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

    checkSession();

    function handleUnauthorized() {
      setUser(null);
    }

    window.addEventListener(
      "auth:unauthorized",
      handleUnauthorized
    );

    return () => {
      controller.abort();

      window.removeEventListener(
        "auth:unauthorized",
        handleUnauthorized
      );
    };
  }, [retry]);

  function retrySession() {
    setSessionError("");
    setLoading(true);
    setRetry((previous) => previous + 1);
  }

  async function login(credentials) {
    const result = await loginUser(credentials);
    setUser(result.user);
    return result;
  }

  async function logout() {
    await logoutUser();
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
