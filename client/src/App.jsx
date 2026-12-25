import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ToastProvider } from "./context/ToastContext";

import ToastContainer from "./components/common/ToastContainer";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <NotificationProvider>
          <ToastContainer />
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;