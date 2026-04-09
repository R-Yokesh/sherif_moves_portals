import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="auth-container">
      <Outlet /> {/* Renders nested routes */}
    </div>
  );
};

export default AuthLayout;
