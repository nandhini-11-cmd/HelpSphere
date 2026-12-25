import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";

import ToastContainer from "./components/common/ToastContainer";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ToastContainer />
        <AppRoutes />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;