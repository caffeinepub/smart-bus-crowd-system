import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { Layout, type Page } from "./components/Layout";
import { AdminDashboard } from "./pages/AdminDashboard";
import { DriverPortal } from "./pages/DriverPortal";
import { Home } from "./pages/Home";
import { LiveMap } from "./pages/LiveMap";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <Home onNavigate={setCurrentPage} />;
      case "map":
        return <LiveMap />;
      case "driver":
        return <DriverPortal />;
      case "admin":
        return <AdminDashboard />;
      default:
        return <Home onNavigate={setCurrentPage} />;
    }
  };

  return (
    <>
      <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
        {renderPage()}
      </Layout>
      <Toaster position="top-right" />
    </>
  );
}
