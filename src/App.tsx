import { Navigate, Route, Routes } from "react-router-dom";
import { AuthLoading, Authenticated, Unauthenticated } from "convex/react";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Customers } from "./pages/Customers";
import { CustomerDetail } from "./pages/CustomerDetail";
import { Invoices } from "./pages/Invoices";
import { InvoiceDetail } from "./pages/InvoiceDetail";

function Loading() {
  return (
    <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
      불러오는 중…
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
          <Route path="*" element={<Login />} />
        </Routes>
      </Unauthenticated>

      <Authenticated>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:id" element={<CustomerDetail />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoices/:id" element={<InvoiceDetail />} />
            <Route path="*" element={<Navigate to="/customers" replace />} />
          </Route>
        </Routes>
      </Authenticated>
    </>
  );
}
