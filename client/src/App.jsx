import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Search from "./pages/Search.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import { isOnboarded } from "./lib/storage.js";

function Shell() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-[480px] bg-canvas md:max-w-none">
      <Outlet />
    </div>
  );
}

function RequireOnboarding({ children }) {
  return isOnboarded() ? children : <Navigate to="/welcome" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route
          path="/"
          element={
            <RequireOnboarding>
              <Home />
            </RequireOnboarding>
          }
        />
        <Route path="/search" element={<Search />} />
        <Route path="/welcome" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
