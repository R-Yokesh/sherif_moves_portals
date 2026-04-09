import { Outlet } from "react-router-dom";
import SidebarComp from "../commonComponents/Sidebar/Sidebar";
 
const StudentLayout = () => {
  return (
    
    <div className="student-container" style={{ display: "flex", height: "auto", overflow: "hidden" }}>
     
      <SidebarComp />
     
    
      <main
        style={{
          flexGrow: 1,
          // padding: "25px",
          backgroundColor: "#FFFFFF",
          height: "100vh",
          overflowY: "auto",
          position: "relative"
        }}
      >

        <div className="mobile-spacer" style={{ height: "50px", display: "none" }} />
       
        <Outlet />
      </main>
 
      <style jsx>{`
        @media (max-width: 767px) {
          .mobile-spacer { display: block !important; }
        }
      `}</style>
    </div>
  );
};
 
export default StudentLayout;
 