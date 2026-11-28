import { Outlet } from "react-router";
import PublicNavbar from "../Components/Navber/PublicNavbar";
import PublicFooter from "../Components/Footer/PublicFooter";

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-base-100 text-base-content">
      <PublicNavbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  );
}
