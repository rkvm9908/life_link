import { BrowserRouter, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./features/auth/providers/AuthProvider";
import { ProtectedRoute } from "./app/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { DashboardPage } from "./features/dashboard/pages/DashboardPage";
import { DonorsPage } from "./features/donors/pages/DonorsPage";
import { InventoryPage } from "./features/inventory/pages/InventoryPage";
import { LandingPage } from "./features/landing/pages/LandingPage";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { NotFoundPage } from "./features/others/pages/NotFoundPage";
import { RegisterPage } from "./features/auth/pages/RegisterPage";
import { RequestsPage } from "./features/requests/pages/RequestsPage";
import { DonorProfilePage } from "./features/donors/pages/DonorProfilePage";
import { RecipientProfilePage } from "./features/recipients/pages/RecipientProfilePage";
import { HospitalsPage } from "./features/hospitals/pages/HospitalsPage";
import { ForgotPasswordPage } from "./features/auth/pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./features/auth/pages/ResetPasswordPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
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