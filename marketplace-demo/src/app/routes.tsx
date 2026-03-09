import { Route, Routes } from "react-router-dom";

import { RequireAuth, RequireRole } from "./auth/guards";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Profile } from "./pages/Profile";
import { ApiPlayground } from "./pages/ApiPlayground";
import { Admin } from "./pages/Admin";
import { Forbidden } from "./pages/Forbidden";
import { NotFound } from "./pages/NotFound";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* OIDC redirect usually lands here */}
      <Route
        path="/callback"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />

      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />

      <Route
        path="/profile"
        element={
          <RequireAuth>
            <Profile />
          </RequireAuth>
        }
      />

      <Route
        path="/api"
        element={
          <RequireAuth>
            <ApiPlayground />
          </RequireAuth>
        }
      />

      <Route
        path="/admin"
        element={
          <RequireAuth>
            <RequireRole>
              <Admin />
            </RequireRole>
          </RequireAuth>
        }
      />

      <Route path="/forbidden" element={<Forbidden />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
