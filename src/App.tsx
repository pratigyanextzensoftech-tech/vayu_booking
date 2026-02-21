import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import FlightsPage from "./pages/Flights";
import HolidaysPage from "./pages/Holidays";
import VisaPage from "./pages/Visa";
import HotelsPage from "./pages/Hotels";
import ContactPage from "./pages/Contact";
import AboutPage from "./pages/About";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsPage from "./pages/Terms";
import RefundPolicy from "./pages/RefundPolicy";
import SignatureFormPage from "./pages/SignatureForm";
import SignatureSuccess from "./pages/SignatureSuccess";
import AdminLogin from "./pages/AdminLogin";
import AdminHome from "./pages/AdminHome";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRoute from "./components/AdminRoute";
import { AuthProvider } from "./contexts/AuthContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/flights" element={<FlightsPage />} />
            <Route path="/holidays" element={<HolidaysPage />} />
            <Route path="/visa" element={<VisaPage />} />
            <Route path="/hotels" element={<HotelsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />
            <Route path="/signature" element={<SignatureFormPage />} />
            <Route path="/signature/success" element={<SignatureSuccess />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminRoute><AdminHome /></AdminRoute>} />
            <Route path="/admin/dashboard" element={<AdminRoute><AdminHome /></AdminRoute>} />
            <Route path="/admin/submissions" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
