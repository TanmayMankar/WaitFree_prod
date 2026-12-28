import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../api/api";

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkingRoom, setCheckingRoom] = useState(true);

  useEffect(() => {
    const checkRoomStatus = async () => {
      try {
        // 1. Check if the user is hosting a room
        await api.get("/room/getMyRoom");
        navigate("/create-room", { replace: true });
        return;
      } catch (err) {
        if (err.response?.status !== 404) {
          console.error("Host room check error:", err);
        }
      }

      try {
        // 2. Check if the user has joined someone else's room
        // (Switch to api.get("/rooms/get") if your backend route uses GET + req.query)
        const res = await api.post("/room/getRoom");
        navigate("/search-room", {
          replace: true,
          state: { code: res.data.room.code },
        });
        return;
      } catch (err) {
        if (err.response?.status !== 404) {
          console.error("Joined room check error:", err);
        }
      }

      // 3. Neither -> show Create Room / Search Room options
      setCheckingRoom(false);
    };

    checkRoomStatus();
  }, [navigate]);

  if (checkingRoom) {
    return (
      <div className="min-h-screen flex flex-col bg-zinc-50">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center gap-3 px-4">
          <div className="w-6 h-6 rounded-full border-2 border-zinc-200 border-t-emerald-600 animate-spin" />
          <p className="text-sm font-medium text-zinc-500">Loading...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-4 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-3xl mx-auto text-center space-y-6">

            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-zinc-900 leading-tight">
              DON'T WAIT 
              <span className="text-emerald-600"> JUST BE FREE </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-500 max-w-xl mx-auto leading-relaxed">
              Skip the crowded waiting room. With{" "}
              <span className="font-medium text-zinc-800">WaitFree</span>, you
              can launch a digital queue in seconds or join one live and get
              notified right before your turn.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={() => navigate("/create-room")}
                className="w-full sm:w-auto bg-emerald-600 text-white py-3 px-8 rounded-full text-sm font-medium hover:bg-emerald-700 active:scale-[0.99] transition-all shadow-sm shadow-emerald-600/20 cursor-pointer"
              >
                Create Room
              </button>
              <button
                onClick={() => navigate("/search-room")}
                className="w-full sm:w-auto bg-zinc-900 text-white py-3 px-8 rounded-full text-sm font-medium hover:bg-zinc-800 active:scale-[0.99] transition-all cursor-pointer"
              >
                Search Room
              </button>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="px-4 py-16 bg-white border-y border-zinc-200/70">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
                How it works
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
                Built for calm, effortless waiting
              </h2>
              <p className="text-sm text-zinc-500">
                Three simple steps to replace paper tokens and guesswork.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200/70 space-y-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white text-sm font-semibold">
                  1
                </span>
                <h3 className="text-base font-semibold text-zinc-900">
                  Create or join a room
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Hosts open a queue room and share a short room code. Visitors
                  enter the code to grab a digital token immediately.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200/70 space-y-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white text-sm font-semibold">
                  2
                </span>
                <h3 className="text-base font-semibold text-zinc-900">
                  Track your spot live
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Watch the current serving token update in real time—no manual
                  refreshing needed, whether you&apos;re nearby or on the way.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200/70 space-y-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white text-sm font-semibold">
                  3
                </span>
                <h3 className="text-base font-semibold text-zinc-900">
                  Get alerted on time
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Receive instant browser push alerts, chimes, and vibration
                  when your turn is coming up and the moment you&apos;re called.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="px-4 py-16 sm:py-20">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
                Features
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
                Everything you need to run a smooth line
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 space-y-2 shadow-sm">
                <h3 className="text-base font-semibold text-zinc-900">
                  Live WebSocket updates
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Powered by real-time sync so every visitor sees the exact
                  token being served the instant the host advances the queue.
                </p>
              </div>

              <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 space-y-2 shadow-sm">
                <h3 className="text-base font-semibold text-zinc-900">
                  Smart push notifications
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Step away, lock your phone, or switch apps—WaitFree alerts you
                  when only 5 active people are ahead and when it&apos;s your
                  turn.
                </p>
              </div>

              <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 space-y-2 shadow-sm">
                <h3 className="text-base font-semibold text-zinc-900">
                  Zero app installs
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Works straight in the browser on phones and laptops. No
                  downloads, no bulky setup—just open the link and join.
                </p>
              </div>

              <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 space-y-2 shadow-sm">
                <h3 className="text-base font-semibold text-zinc-900">
                  Accurate active counts
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  If someone leaves the room early, WaitFree automatically skips
                  them so your position and alerts stay accurate.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Use Cases Strip */}
        <section className="px-4 py-14 bg-white border-y border-zinc-200/70">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
              Ideal for everyday queues
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[
                "Clinics & Hospitals",
                "Service Counters",
                "College Labs",
                "Salons & Studios",
                "Event Check-ins",
                "Cafes & Takeaways",
              ].map((label) => (
                <span
                  key={label}
                  className="px-4 py-2 rounded-full text-xs font-medium bg-zinc-50 text-zinc-700 border border-zinc-200/80"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="px-4 py-16 sm:py-20">
          <div className="max-w-3xl mx-auto bg-zinc-900 text-white rounded-3xl p-8 sm:p-12 text-center space-y-6">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Ready to leave the waiting line behind?
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 max-w-lg mx-auto">
              Start a room for your visitors in seconds or enter a room code to
              claim your spot right now.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => navigate("/create-room")}
                className="w-full sm:w-auto bg-emerald-600 text-white py-3 px-8 rounded-full text-sm font-medium hover:bg-emerald-500 active:scale-[0.99] transition-all cursor-pointer"
              >
                Create Room
              </button>
              <button
                onClick={() => navigate("/search-room")}
                className="w-full sm:w-auto bg-white text-zinc-900 py-3 px-8 rounded-full text-sm font-medium hover:bg-zinc-100 active:scale-[0.99] transition-all cursor-pointer"
              >
                Search Room
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-200/80 px-4 py-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left space-y-1">
            <p className="text-base font-semibold tracking-tight text-zinc-900">
              Wait<span className="text-emerald-600">Free</span>
            </p>
            <p className="text-xs text-zinc-500">
              Simple, real-time digital queues for modern spaces.
            </p>
          </div>

          <p className="text-xs text-zinc-400">
            © {new Date().getFullYear()} WaitFree. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;