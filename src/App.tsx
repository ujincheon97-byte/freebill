import { Navigate, Route, Routes } from "react-router-dom";
import { AuthLoading, Authenticated, Unauthenticated } from "convex/react";
import { Layout } from "./components/Layout";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Customers } from "./pages/Customers";
import { CustomerDetail } from "./pages/CustomerDetail";
import { Invoices } from "./pages/Invoices";
import { InvoiceDetail } from "./pages/InvoiceDetail";

function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="grid size-10 animate-pulse place-items-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
          F
        </div>
        <p className="text-sm text-muted-foreground">불러오는 중…</p>
      </div>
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
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login initialMode="signIn" />} />
          <Route path="/signup" element={<Login initialMode="signUp" />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Unauthenticated>

      <Authenticated>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:id" element={<CustomerDetail />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoices/:id" element={<InvoiceDetail />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </Authenticated>
    </>
  );
}
