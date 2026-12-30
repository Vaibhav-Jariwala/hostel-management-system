import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export default function Index() {
  return (
    <div className="landing-shell">
      <Navbar />
      <Outlet />
    </div>
  );
}
