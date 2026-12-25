import "./toast.css";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

import { useToast } from "../../context/ToastContext";

const toastConfig = {
  success: {
    icon: CheckCircle,
    title: "Success",
  },
  error: {
    icon: XCircle,
    title: "Error",
  },
  warning: {
    icon: AlertTriangle,
    title: "Warning",
  },
  info: {
    icon: Info,
    title: "Information",
  },
};

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => {
        const config = toastConfig[toast.type] || toastConfig.info;
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            className={`toast toast-${toast.type}`}
            role={toast.type === "error" ? "alert" : "status"}
          >
            <div className="toast-icon">
              <Icon size={21} />
            </div>

            <div className="toast-content">
              <strong>{config.title}</strong>
              <p>{toast.message}</p>
            </div>

            <button
              type="button"
              className="toast-close"
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
            >
              <X size={17} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ToastContainer;