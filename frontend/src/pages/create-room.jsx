import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/api";
import { socket } from "../socket.js";

const CreateRoom = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [room, setRoom] = useState(null);
  const [currentMemberName, setCurrentMemberName] = useState(null);
  const [currentNumber, setCurrentNumber] = useState(0);
  const [addedMemberNumber, setAddedMemberNumber] = useState(null);

  // Create form state
  const [form, setForm] = useState({ name: "", code: "", limit: 50 });

  // Offline member form state
  const [offlineName, setOfflineName] = useState("");

  // Feedback
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchMyRoom = async () => {
    try {
      setLoading(true);
      const res = await api.get("/room/getMyRoom");
      setRoom(res.data.room);
      setCurrentMemberName(res.data.name ?? null);
      setCurrentNumber(res.data.currentNumber ?? 0);
    } catch (err) {
      if (err.response?.status === 404) {
        setRoom(null);
      } else {
        setError(err.response?.data?.message || "Failed to load room");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRoom();
  }, []);

  useEffect(() => {
    if (!room?.code) return;

    // Join the room's Socket.IO channel
    socket.emit("joinRoom", room.code);

    // Listen for live updates when "Next Member" is clicked
    const handleQueueUpdate = ({ currentNumber, currentMemberName }) => {
      setCurrentNumber(currentNumber);
      setCurrentMemberName(currentMemberName);
    };

    socket.on("roomUpdated", handleQueueUpdate);

    // Cleanup listener when component unmounts or room changes
    return () => {
      socket.off("roomUpdated", handleQueueUpdate);
    };
  }, [room?.code]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post("/room/create", {
        name: form.name.trim(),
        code: form.code.trim(),
        limit: Number(form.limit),
      });
      await fetchMyRoom();
      setMessage("Room created successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create room");
    }
  };

  const handleNext = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await api.post("/room/next");
      const member = res.data.member;
      setMessage(res.data.message);
      setAddedMemberNumber(null);
    } catch (err) {
      setError(err.response?.data?.message || "No more active members");
    }
  };

  const handleAddOffline = async (e) => {
    e.preventDefault();
    if (!offlineName.trim()) return;
    setError("");
    setMessage("");
    try {
      const res = await api.post("/room/add", { name: offlineName.trim() });
      setOfflineName("");
      setMessage(res.data.message);
      setAddedMemberNumber(res.data.memberNumber);
    } catch (err) {
      setError(err.response?.data?.message || "Could not add member");
    }
  };

  const handleDeleteRoom = async () => {
    setError("");
    setMessage("");
    try {
      const res = await api.delete("/room/delete");
      setRoom(null);
      setCurrentMemberName(null);
      setCurrentNumber(0);
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete room");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-zinc-200/80 p-7 sm:p-8 rounded-3xl shadow-sm space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
                {room ? room.name : "Create Room"}
              </h1>
            </div>

            {!room && (
              <button
                onClick={() => navigate("/")}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 px-3.5 py-1.5 rounded-full border border-zinc-200 hover:border-zinc-300 transition-colors cursor-pointer"
              >
                Back
              </button>
            )}
          </div>

          {/* Feedback Messages */}
          {(error || message || addedMemberNumber) && (
            <div className="space-y-2">
              {error && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200/70 px-4 py-2.5 rounded-2xl text-center">
                  {error}
                </p>
              )}
              {message && (
                <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-4 py-2.5 rounded-2xl text-center">
                  {message}
                </p>
              )}
              {addedMemberNumber && (
                <p className="text-xs font-medium text-emerald-800 bg-emerald-50/70 border border-emerald-200/60 px-4 py-2 rounded-2xl text-center">
                  Added at token <span className="font-semibold">#{addedMemberNumber}</span>
                </p>
              )}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10">
              <div className="w-6 h-6 rounded-full border-2 border-zinc-200 border-t-emerald-600 animate-spin" />
              <p className="text-sm font-medium text-zinc-500">Loading...</p>
            </div>
          ) : !room ? (
            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">
                  Room Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Morning OPD"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">
                  Room Code
                </label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g. OPD101"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">
                  Member Limit
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.limit}
                  onChange={(e) => setForm({ ...form, limit: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-4 py-2.5 text-sm text-zinc-900 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-emerald-600 text-white py-3 px-6 rounded-full text-sm font-medium hover:bg-emerald-700 active:scale-[0.99] transition-all shadow-sm shadow-emerald-600/20 cursor-pointer"
              >
                Create Room
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Now Serving Card */}
              <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-6 text-center space-y-2">
                <p className="text-[11px] uppercase tracking-widest text-emerald-600 font-semibold">
                  Now Serving
                </p>
                <p className="text-5xl font-bold tracking-tight text-zinc-900">
                  #{currentNumber}
                </p>
                <p className="text-sm font-medium text-zinc-600">
                  {currentMemberName || "No one serving yet"}
                </p>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-white border border-zinc-200 text-zinc-600">
                    Room Code:
                    <span className="font-semibold text-zinc-900">
                      {room.code}
                    </span>
                  </span>
                </div>
              </div>

              {/* Next Member Button */}
              <button
                onClick={handleNext}
                className="w-full bg-emerald-600 text-white py-3 px-6 rounded-full text-sm font-medium hover:bg-emerald-700 active:scale-[0.99] transition-all shadow-sm shadow-emerald-600/20 cursor-pointer"
              >
                Next Member
              </button>

              {/* Walk-in Form */}
              <form onSubmit={handleAddOffline} className="flex gap-2">
                <input
                  type="text"
                  value={offlineName}
                  onChange={(e) => setOfflineName(e.target.value)}
                  placeholder="Walk-in member name"
                  className="flex-1 bg-zinc-50 border border-zinc-200 rounded-full px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                />
                <button
                  type="submit"
                  className="bg-zinc-900 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-800 active:scale-[0.99] transition-all cursor-pointer"
                >
                  Add
                </button>
              </form>

              <div className="pt-2 border-t border-zinc-100">
                <button
                  onClick={handleDeleteRoom}
                  className="w-full bg-white text-red-600 border border-red-200 py-2.5 px-6 rounded-full text-sm font-medium hover:bg-red-50 hover:border-red-300 active:scale-[0.99] transition-all cursor-pointer"
                >
                  Delete Room
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CreateRoom;