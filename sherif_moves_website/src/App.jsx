import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Header from "./commonComponents/Header/Header";
import Footer from "./commonComponents/Footer/Footer";
import HomePage from "./pages/HomePage/HomePage";
import ScrollToTop from "./components/ScrollToTop"; 
import CourseCatalogPage from "./pages/CourseCatalogPage/CourseCatalogPage";
import ContactusPage from "./pages/ContactusPage/ContactusPage";
import ChooseYourBatchPage from "./pages/ChooseYourBatchPage/ChooseYourBatchPage";
import BatchRegisterPage from "./pages/BatchRegisterPage/BatchRegisterPage";
import OfflineBatchesPage from "./pages/OfflineBatchesPage/OfflineBatchesPage";
import EnrollRegisterPage from "./pages/EnrollRegisterPage/EnrollRegisterPage";
import PaymentFlowPage from "./pages/PaymentFlowPage/PaymentFlowPage";
import { ToastContainer } from "react-toastify";
import Upcoming from "./commonComponents/UpcomingSection/Upcoming";
import EnrollLoginPage from "./pages/EnrollLoginPage/EnrollLoginPage";
import ConfirmEnrollment from "./components/EnrollLoginComp/ConfirmEnrollment";

function App() {
  const location = useLocation();

  // Paths where Header & Footer should be visible
  const showHeaderFooterPaths = [
    "/",
    "/courses",
    "/batch-register",
    "/choose-your-batch",
    "/offline-batches",
    "/student-register",
    "/student-login",
    "/confirm-enrollment",
    "/payment",
    "/upcoming",
    "/contact"
  ];

  const shouldShowHeaderFooter =
    showHeaderFooterPaths.includes(location.pathname);

  return (
    <>
      {/* Scroll to top on route change */}
      <ScrollToTop />

      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      {/* Header */}
      {shouldShowHeaderFooter && <Header />}

      {/* Routes */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CourseCatalogPage />} />
        <Route path="/batch-register" element={<BatchRegisterPage />} />
        <Route path="/choose-your-batch" element={<ChooseYourBatchPage />} />
        <Route path="/offline-batches" element={<OfflineBatchesPage />} />
        <Route path="/student-login" element={<EnrollLoginPage />} />
        <Route path="/confirm-enrollment" element={<ConfirmEnrollment />} />
        <Route path="/student-register" element={<EnrollRegisterPage />} />
        <Route path="/payment" element={<PaymentFlowPage />} />
        <Route path="/contact" element={<ContactusPage />} />  

        {/* Fallback route for Upcoming Section  */}
        <Route path="/upcoming" element={<Upcoming />} />
      </Routes>
      

      {/* Footer */}
      {shouldShowHeaderFooter && <Footer />}
    </>
  );
}

export default App;
