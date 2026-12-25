import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toastIdRef = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((previousToasts) =>
      previousToasts.filter((toast) => toast.id !== id)
    );
  }, []);

  const showToast = useCallback(
    (message, type = "info", duration = 3500) => {
      const id = ++toastIdRef.current;

      const newToast = {
        id,
        message,
        type,
      };

      setToasts((previousToasts) => [
        ...previousToasts,
        newToast,
      ]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    [removeToast]
  );

  const success = useCallback(
    (message, duration) =>
      showToast(message, "success", duration),
    [showToast]
  );

  const error = useCallback(
    (message, duration) =>
      showToast(message, "error", duration),
    [showToast]
  );

  const warning = useCallback(
    (message, duration) =>
      showToast(message, "warning", duration),
    [showToast]
  );

  const info = useCallback(
    (message, duration) =>
      showToast(message, "info", duration),
    [showToast]
  );

  const value = useMemo(
    () => ({
      toasts,
      showToast,
      success,
      error,
      warning,
      info,
      removeToast,
    }),
    [
      toasts,
      showToast,
      success,
      error,
      warning,
      info,
      removeToast,
    ]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider.");
  }

  return context;
}