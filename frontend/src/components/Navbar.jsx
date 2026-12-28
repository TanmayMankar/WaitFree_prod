import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/api";

const Navbar = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setUser(null);
      navigate("/login");
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-4 sm:px-8 py-3.5">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <span className="text-lg font-semibold tracking-tight text-zinc-900 select-none">
          Wait<span className="text-emerald-600">Free</span>
        </span>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={handleLogout}
            className="bg-zinc-900 text-white px-5 py-2 rounded-full text-xs font-medium hover:bg-red-600 active:scale-[0.98] transition-all cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;