import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { GuestOnly, RequireCafe, RequireCustomer, useAuth } from "./auth";
import { AppModeContext, realPath } from "./lib/app-mode";
import { CustomerFrame } from "./components/customer-frame";
import { ActivityPage } from "./pages/ActivityPage";
import { SignupPage } from "./pages/AuthPages";
import {
  CafeLoginPanel,
  CustomerLoginPanel,
  LoginChooserPanel,
  LoginLayout,
} from "./pages/LoginFlow";
import { CafeDeskPage, CafeProfilePage } from "./pages/CafeDeskPages";
import { CafeDetailPage } from "./pages/CafeDetailPage";
import { CafesPage } from "./pages/CafesPage";
import { CodePage } from "./pages/CodePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PassPage } from "./pages/PassPage";
import { PassPickPage } from "./pages/PassPickPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { PrivacyPage, TermsPage } from "./pages/LegalPages";
import { StartPage } from "./pages/StartPage";
import { WelcomePage } from "./pages/WelcomePage";

function CustomerLayout() {
  return (
    <RequireCustomer>
      <CustomerFrame>
        <Outlet />
      </CustomerFrame>
    </RequireCustomer>
  );
}

/** The customer app for visitors who are not logged in (the "App" tab). */
function GuestAppLayout() {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();
  if (loading) return null;
  if (user?.role === "customer") return <Navigate to={`${realPath(pathname)}${search}`} replace />;
  if (user?.role === "cafe") return <Navigate to="/cafe" replace />;
  return (
    <AppModeContext.Provider value={{ guest: true }}>
      <CustomerFrame>
        <Outlet />
      </CustomerFrame>
    </AppModeContext.Provider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <GuestOnly>
            <WelcomePage />
          </GuestOnly>
        }
      />
      <Route
        path="/start"
        element={
          <GuestOnly>
            <StartPage />
          </GuestOnly>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestOnly>
            <SignupPage />
          </GuestOnly>
        }
      />
      <Route
        path="/login"
        element={
          <GuestOnly>
            <LoginLayout />
          </GuestOnly>
        }
      >
        <Route index element={<LoginChooserPanel />} />
        <Route path="customer" element={<CustomerLoginPanel />} />
        <Route path="cafe" element={<CafeLoginPanel />} />
      </Route>

      <Route path="/app" element={<GuestAppLayout />}>
        <Route index element={<CafesPage />} />
        <Route path="cafes/:id" element={<CafeDetailPage />} />
        <Route path="pass" element={<PassPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />

      <Route element={<CustomerLayout />}>
        <Route path="/cafes" element={<CafesPage />} />
        <Route path="/cafes/:id" element={<CafeDetailPage />} />
        <Route path="/pass" element={<PassPage />} />
        <Route path="/pass/pick" element={<PassPickPage />} />
        <Route path="/code/:id" element={<CodePage />} />
        <Route path="/activity" element={<ActivityPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route
        path="/cafe"
        element={
          <RequireCafe>
            <CafeDeskPage />
          </RequireCafe>
        }
      />
      <Route
        path="/cafe/profile"
        element={
          <RequireCafe>
            <CafeProfilePage />
          </RequireCafe>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
