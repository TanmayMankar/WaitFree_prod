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
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white p-6 rounded-xl shadow-md space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-800">
              {room ? room.name : "Create Room"}
            </h1>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-2.5 rounded-lg">
                {error}
              </p>
            )}
            {message && (
              <p className="text-sm text-green-700 bg-green-50 p-2.5 rounded-lg">
                {message}
              </p>
            )}
            {addedMemberNumber && (
              <p className="text-sm text-green-700 bg-green-50 p-2.5 rounded-lg">
                at #{addedMemberNumber}
              </p>
            )}
            {!room && (
              <button
                onClick={() => navigate("/")}
                className="text-sm text-blue-600 hover:underline"
              >
                Back
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-sm text-gray-500 text-center py-6">Loading...</p>
          ) : !room ? (
            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Morning OPD"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room Code
                </label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g. OPD101"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Member Limit
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.limit}
                  onChange={(e) => setForm({ ...form, limit: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700"
              >
                Create Room
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="bg-blue-50 rounded-xl p-4 text-center space-y-1">
                <p className="text-xs uppercase tracking-wide text-blue-700 font-semibold">
                  Now Serving
                </p>
                <p className="text-4xl font-bold text-blue-900">
                  #{currentNumber}
                </p>
                <p className="text-sm text-gray-700">
                  {currentMemberName || "No one serving yet"}
                </p>
                <p className="text-xs text-gray-600 pt-1">
                  Room Code:{" "}
                  <span className="font-semibold text-gray-800">
                    {room.code}
                  </span>
                </p>
              </div>

              <button
                onClick={handleNext}
                className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700"
              >
                Next Member
              </button>

              <form onSubmit={handleAddOffline} className="flex gap-2">
                <input
                  type="text"
                  value={offlineName}
                  onChange={(e) => setOfflineName(e.target.value)}
                  placeholder="Walk-in member name"
                  className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                />
                <button
                  type="submit"
                  className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-900"
                >
                  Add
                </button>
              </form>

              <button
                onClick={handleDeleteRoom}
                className="w-full bg-red-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700"
              >
                Delete Room
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CreateRoom;