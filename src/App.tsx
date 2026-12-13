import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthLoading, Authenticated, Unauthenticated } from "convex/react";
import { Layout } from "./components/Layout";
import { LogoMark } from "./components/Logo";

const Landing = lazy(() =>
  import("./pages/Landing").then((m) => ({ default: m.Landing })),
);
const Login = lazy(() =>
  import("./pages/Login").then((m) => ({ default: m.Login })),
);
const Dashboard = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })),
);
const Customers = lazy(() =>
  import("./pages/Customers").then((m) => ({ default: m.Customers })),
);
const CustomerDetail = lazy(() =>
  import("./pages/CustomerDetail").then((m) => ({ default: m.CustomerDetail })),
);
const Invoices = lazy(() =>
  import("./pages/Invoices").then((m) => ({ default: m.Invoices })),
);
const InvoiceDetail = lazy(() =>
  import("./pages/InvoiceDetail").then((m) => ({ default: m.InvoiceDetail })),
);
const Calculator = lazy(() =>
  import("./pages/Calculator").then((m) => ({ default: m.Calculator })),
);
const Upgrade = lazy(() =>
  import("./pages/Upgrade").then((m) => ({ default: m.Upgrade })),
);

function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <LogoMark className="size-10 animate-pulse" tone="green" />
        <p className="text-sm text-muted-foreground">불러오는 중…</p>
      </div>
    </div>
  );
}

function PageFallback() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <p className="text-sm text-muted-foreground">불러오는 중…</p>
    </div>
  );
}

export function App() {
  return (
    <>
      <AuthLoading>
        <Loading />
      </AuthLoading>

      <Unauthenticated>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login initialMode="signIn" />} />
            <Route path="/signup" element={<Login initialMode="signUp" />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </Unauthenticated>

      <Authenticated>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/customers/:id" element={<CustomerDetail />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/invoices/:id" element={<InvoiceDetail />} />
              <Route path="/calculator" element={<Calculator />} />
              <Route path="/upgrade" element={<Upgrade />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </Authenticated>
    </>
  );
}
