import { BrowserRouter, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./auth/AuthProvider";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { DonorsPage } from "./pages/DonorsPage";
import { InventoryPage } from "./pages/InventoryPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RegisterPage } from "./pages/RegisterPage";
import { RequestsPage } from "./pages/RequestsPage";
import { DonorProfilePage } from "./pages/DonorProfilePage";
import { RecipientProfilePage } from "./pages/RecipientProfilePage";
import { HospitalsPage } from "./pages/HospitalsPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={
                <AppLayout>
                  <DashboardPage />
                </AppLayout>
              }
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["admin", "staff"]} />}>
            <Route
              path="/donors"
              element={
                <AppLayout>
                  <DonorsPage />
                </AppLayout>
              }
            />

            <Route
              path="/inventory"
              element={
                <AppLayout>
                  <InventoryPage />
                </AppLayout>
              }
            />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["admin", "staff", "recipient"]} />}>
              <Route
                path="/requests"
                element={
                  <AppLayout>
                    <RequestsPage />
                  </AppLayout>
                }
              />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["donor"]} />}>
                <Route
                  path="/profile"
                  element={
                    <AppLayout>
                      <DonorProfilePage />
                    </AppLayout>
                  }
                />
              </Route>
              <Route element={<ProtectedRoute allowedRoles={["recipient"]} />}>
                  <Route
                    path="/recipient/profile"
                    element={
                      <AppLayout>
                        <RecipientProfilePage />
                      </AppLayout>
                    }
                  />
                </Route>
                <Route element={<ProtectedRoute allowedRoles={["admin", "staff"]} />}>
                    <Route
                      path="/hospitals"
                      element={
                        <AppLayout>
                          <HospitalsPage />
                        </AppLayout>
                      }
                    />
                  </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;