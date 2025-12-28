import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Comandas from "./pages/Comandas";
import Buffet from "./pages/Buffet";
import Garcom from "./pages/Garcom";
import Caixa from "./pages/Caixa";
import Porteiro from "./pages/Porteiro";
import Estoque from "./pages/Estoque";
import Relatorios from "./pages/Relatorios";
import Cancelamentos from "./pages/Cancelamentos";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/comandas" element={
        <ProtectedRoute>
          <Comandas />
        </ProtectedRoute>
      } />
      <Route path="/buffet" element={
        <ProtectedRoute>
          <Buffet />
        </ProtectedRoute>
      } />
      <Route path="/garcom" element={
        <ProtectedRoute>
          <Garcom />
        </ProtectedRoute>
      } />
      <Route path="/caixa" element={
        <ProtectedRoute>
          <Caixa />
        </ProtectedRoute>
      } />
      <Route path="/porteiro" element={
        <ProtectedRoute>
          <Porteiro />
        </ProtectedRoute>
      } />
      <Route path="/estoque" element={
        <ProtectedRoute>
          <Estoque />
        </ProtectedRoute>
      } />
      <Route path="/relatorios" element={
        <ProtectedRoute>
          <Relatorios />
        </ProtectedRoute>
      } />
      <Route path="/cancelamentos" element={
        <ProtectedRoute>
          <Cancelamentos />
        </ProtectedRoute>
      } />
      <Route path="/admin" element={
        <ProtectedRoute>
          <Admin />
        </ProtectedRoute>
      } />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
