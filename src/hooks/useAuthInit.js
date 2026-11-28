import { useEffect, useRef } from "react";
import { useAuthStore } from "../store/authStore";
import api from "../services/api";

export const useAuthInit = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setInitializing = useAuthStore((state) => state.setInitializing);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    const initAuth = async () => {
      const accessToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      // If no access or refresh token exists, remain logged out
      if (!accessToken && !refreshToken) {
        clearAuth();
        setInitializing(false);
        return;
      }

      try {
        // Call /auth/me. If token is expired, Axios interceptor will automatically refresh and retry.
        const response = await api.get("/auth/me");
        if (response.data?.data) {
          setUser(response.data.data);
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        setInitializing(false);
      }
    };

    initAuth();
  }, [setUser, clearAuth, setInitializing]);
};

export default useAuthInit;
