import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index.jsx";
import { AuthProvider } from "./AuthContext.jsx";
import Emergency from "./pages/Emergency.jsx";
import FirstAid from "./pages/FirstAid.jsx";
import Nearby from "./pages/Nearby.jsx";
import Profile from "./pages/Profile.jsx";
import Chat from "./pages/Chat.jsx";
import Medicine from "./pages/Medicine.jsx";
import NotFound from "./pages/NotFound.jsx";
import SignUp from "./pages/SignUp.jsx";
import Login from "./pages/Login.jsx";
import Feedback from "./pages/Feedback.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import EmergencyQR from "./pages/EmergencyQR.jsx";
import PublicProfile from "./pages/PublicProfile.jsx";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
    <QueryClientProvider client={queryClient}>
      <AuthProvider> 
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/login" element={<Login />} />
              
              {/* Routes that require authentication */}
              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<Profile />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="/emergency-qr" element={<EmergencyQR />} />
              </Route>

              {/* Publicly accessible routes */}
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/first-aid" element={<FirstAid />} />
              <Route path="/nearby" element={<Nearby />} />
              <Route path="/medicine" element={<Medicine />} />
              <Route path="/video-guides" element={<FirstAid />} />
              <Route path="/public-profile/:userId" element={<PublicProfile />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
