
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/home.jsx";
import MatchDetails from "./pages/matchDetails.jsx";
import Login from "./pages/login.jsx";
import Register from "./pages/register.jsx";
import Welcome from "./pages/welcome.jsx";
import ProtectedRoute from "./pages/protectedRoute.jsx";
import AdminRoute from "./pages/adminRoute.jsx";
import FanRoute from "./pages/fanRoute.jsx";
import AdminDashboard from "./pages/adminDashboard.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* All authenticated users */}
        <Route element={<ProtectedRoute />}>
          <Route path="/match/:id" element={<MatchDetails />} />
        </Route>

        {/* Fan only pages */}
        <Route element={<FanRoute />}>
          <Route path="/dashboard" element={<Home />} />
        </Route>

        {/* Admin only pages */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
