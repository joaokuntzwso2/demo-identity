import { Routes, Route } from "react-router-dom";
import { NavBar } from "./components/NavBar";
import { RequireAuth, RequireRole } from "./auth/guards";

import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Callback } from "./pages/Callback";
import { Dashboard } from "./pages/Dashboard";
import { Profile } from "./pages/Profile";
import { ApiPlayground } from "./pages/ApiPlayground";
import { Admin } from "./pages/Admin";
import { AgentDemo } from "./pages/AgentDemo";
import { Forbidden } from "./pages/Forbidden";
import { NotFound } from "./pages/NotFound";

export function App() {
  return (
    <>
      <NavBar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/callback" element={<Callback />} />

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
          path="/agent"
          element={
            <RequireAuth>
              <RequireRole>
                <AgentDemo />
              </RequireRole>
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
    </>
  );
}