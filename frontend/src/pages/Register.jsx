import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState({});
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError({});
    setLoading(true);

    try {
      const res = await api.post("/auth/register", { name, email, password });
      navigate("/");
    } catch (err) {
      const data = err.response?.data;

      if (data?.errors?.length) {
        // Convert [{ field: "email", message: "..." }] into { email: "..." }
        const fieldErrors = {};
        data.errors.forEach((item) => {
          fieldErrors[item.field] = item.message;
        });
        setError(fieldErrors);
      } else {
        // Fallback for 500 errors, network issues, or single message errors
        setError({ general: data?.message || "Something went wrong" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-emerald-500 flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
      {/* Subtle geometric gradient & dot overlay */}
      <div className="absolute inset-0 bg-linear-to-br from-emerald-400 via-emerald-500 to-emerald-600" />
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_1px,transparent_1px)] bg-size-[16px_16px]" />

      {/* Centered White Form Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-8 md:p-10 shadow-[0_20px_50px_rgba(4,120,87,0.3)] border border-white/20">
        <div className="mb-6">
          <h1 className="text-2xl font-black tracking-tight text-zinc-950">
            Create Account
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Sign up to start managing or tracking queues
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error.general && (
            <p className="text-red-500 text-sm">{error.general}</p>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError((prev) => ({ ...prev, name: "" })); // Clear error on typing
              }}
              required
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium"
              placeholder="Enter your name"
            />
            {error.name && (
              <p className="text-red-500 text-xs mt-1">{error.name}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
              Email Address
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError((prev) => ({ ...prev, email: "" })); // Clear error on typing
              }}
              required
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium"
              placeholder="you@example.com"
            />
            {error.email && (
              <p className="text-red-500 text-xs mt-1">{error.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError((prev) => ({ ...prev, password: "" })); // Clear error on typing
              }}
              required
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium"
              placeholder="••••••••"
            />
            {error.password && (
              <p className="text-red-500 text-xs mt-1">{error.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-zinc-950 py-3.5 text-sm font-bold text-white shadow-lg shadow-zinc-950/20 hover:bg-zinc-900 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer mt-2"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-zinc-100 text-center">
          <p className="text-sm text-zinc-500 font-medium">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline transition-colors"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;