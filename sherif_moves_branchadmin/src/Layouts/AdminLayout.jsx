import { Outlet } from "react-router-dom";
import SidebarComp from "../commonComponents/SidebarComp/Sidebar";

const AdminLayout = () => {
  return (
    <div
      className="admin-container"
      style={{ display: "flex", height: "auto", overflow: "hidden" }}
    >
      <SidebarComp />

      <main
        style={{
          flexGrow: 1,
          backgroundColor: "#FFFFFF",
          height: "100vh",
          overflowY: "auto",
          position: "relative",
        }}
      >
        <div
          className="mobile-spacer"
          style={{ height: "50px", display: "none" }}
        />

        <Outlet />
      </main>

      {/* ✅ Removed "jsx" */}
      <style>
        {`
          @media (max-width: 767px) {
            .mobile-spacer {
              display: block !important;
            }
          }
        `}
      </style>
    </div>
  );
};

export default AdminLayout;