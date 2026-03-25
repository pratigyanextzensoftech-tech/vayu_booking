import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/BackToTop";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import FlightsPage from "./pages/Flights";
import FlightSearchLoading from "./pages/FlightSearchLoading";
import FlightRedirect from "./pages/FlightRedirect";
import FlightResults from "./pages/FlightResults";
import HolidaysPage from "./pages/Holidays";
import VisaPage from "./pages/Visa";
import HotelsPage from "./pages/Hotels";
import ContactPage from "./pages/Contact";
import AboutPage from "./pages/About";   
import SignatureFormPage from "./pages/SignatureForm";
import SignatureSuccess from "./pages/SignatureSuccess";
import VerifySignature from "./pages/VerifySignature";
import AdminLogin from "./pages/AdminLogin";
import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./components/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import AdminLeads from "./pages/admin/Leads";
import AdminSignatureForms from "./pages/admin/SignatureForms";
import AdminPages from "./pages/admin/Pages";
import AddPage from "./pages/admin/AddPage";
import AdminBlogs from "./pages/admin/Blogs";
import AddBlog from "./pages/admin/AddBlog";
import BlogCategories from "./pages/admin/BlogCategories";
import AddBlogCategory from "./pages/admin/AddBlogCategory";
import BlogSubCategories from "./pages/admin/BlogSubCategories";
import AddBlogSubCategory from "./pages/admin/AddBlogSubCategory";
import AdminMenus from "./pages/admin/Menus";
import AdminUsers from "./pages/admin/Users";
import AdminSettings from "./pages/admin/Settings";
import Offers from "./pages/admin/Offers";
import AddOffer from "./pages/admin/AddOffer";
import EditOffer from "./pages/admin/EditOffer";
import OfferCategories from "./pages/admin/OfferCategories";
import AddOfferCategory from "./pages/admin/AddOfferCategory";
import Testimonials from "./pages/admin/Testimonials";
import AddTestimonial from "./pages/admin/AddTestimonial";
import Permissions from "./pages/admin/Permissions";
import MyProfile from "./pages/admin/MyProfile";
import DatabaseBackup from "./pages/admin/DatabaseBackup";
import DynamicPage from "./pages/DynamicPage";
import BlogDetail from "./pages/BlogDetail";
import BlogListing from "./pages/BlogListing";
import BlogPage from "./pages/Blog";
import OfferDetail from "./pages/OfferDetail";
import OfferListing from "./pages/OfferListing";
import OffersPage from "./pages/Offers";
import { AuthProvider } from "./contexts/AuthContext";

// Customer pages
import CustomerSignup from "./pages/CustomerSignup";
import CustomerLogin from "./pages/CustomerLogin";
import CustomerForgotPassword from "./pages/CustomerForgotPassword";
import CustomerResetPassword from "./pages/CustomerResetPassword";
import CustomerRoute from "./components/CustomerRoute";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import DashboardHome from "./pages/customer/DashboardHome";
import MyBookings from "./pages/customer/MyBookings";
import MyReferrals from "./pages/customer/MyReferrals";
import CustomerProfile from "./pages/customer/CustomerProfile";

// Admin new modules
import AdminBookings from "./pages/admin/AdminBookings";
import AdminReferrals from "./pages/admin/AdminReferrals";
import AdminCurrencyRates from "./pages/admin/AdminCurrencyRates";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner /> 
         <BrowserRouter>
          <ScrollToTop />
          <BackToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/flights" element={<FlightsPage />} />
            <Route path="/flight-search-loading" element={<FlightSearchLoading />} />
            <Route path="/flight/result" element={<FlightRedirect />} />
            <Route path="/flight-results" element={<FlightResults />} />
            <Route path="/holidays" element={<HolidaysPage />} />
            <Route path="/visa" element={<VisaPage />} />
            <Route path="/hotels" element={<HotelsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />   
            <Route path="/signature" element={<SignatureFormPage />} />
            <Route path="/signature/success" element={<SignatureSuccess />} />

            {/* Customer Auth */}
            <Route path="/customer/signup" element={<CustomerSignup />} />
            <Route path="/customer/login" element={<CustomerLogin />} />
            <Route path="/customer/forgot-password" element={<CustomerForgotPassword />} />
            <Route path="/customer/reset-password" element={<CustomerResetPassword />} />

            {/* Customer Dashboard */}
            <Route path="/customer/dashboard" element={<CustomerRoute><CustomerDashboard /></CustomerRoute>}>
              <Route index element={<DashboardHome />} />
              <Route path="bookings" element={<MyBookings />} />
              <Route path="referrals" element={<MyReferrals />} />
              <Route path="profile" element={<CustomerProfile />} />
            </Route>

            {/* Admin */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="pages" element={<AdminPages />} />
              <Route path="pages/add" element={<AddPage />} />
              <Route path="blogs" element={<AdminBlogs />} />
              <Route path="blogs/add" element={<AddBlog />} />
              <Route path="blog-categories" element={<BlogCategories />} />
              <Route path="blog-categories/add" element={<AddBlogCategory />} />
              <Route path="blog-sub-categories" element={<BlogSubCategories />} />
              <Route path="blog-sub-categories/add" element={<AddBlogSubCategory />} />
              <Route path="offers" element={<Offers />} />
              <Route path="offers/add" element={<AddOffer />} />
              <Route path="offers/edit/:id" element={<EditOffer />} />
              <Route path="offer-categories" element={<OfferCategories />} />
              <Route path="offer-categories/add" element={<AddOfferCategory />} />
              <Route path="testimonials" element={<Testimonials />} />
              <Route path="testimonials/add" element={<AddTestimonial />} />
              <Route path="menus" element={<AdminMenus />} />
              <Route path="leads" element={<AdminLeads />} />
              <Route path="signatures" element={<AdminSignatureForms />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="permissions" element={<Permissions />} />
              <Route path="backup" element={<DatabaseBackup />} />
              <Route path="my-profile" element={<MyProfile />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="referrals" element={<AdminReferrals />} />
              <Route path="currency-rates" element={<AdminCurrencyRates />} />
            </Route>
            <Route path="/verify/:ref" element={<VerifySignature />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/category/:categorySlug" element={<BlogPage />} />
            <Route path="/blogs" element={<BlogListing />} />
            <Route path="/blog/:slug" element={<BlogDetail />} />
            <Route path="/offer" element={<OffersPage />} />
            <Route path="/offer/category/:categorySlug" element={<OffersPage />} />
            <Route path="/offers" element={<OfferListing />} />
            <Route path="/offer/:slug" element={<OfferDetail />} />
            <Route path="/:slug" element={<DynamicPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
