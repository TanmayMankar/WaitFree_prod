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
      <div className="min-h-screen flex flex-col bg-gray-100">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-500">Loading...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md bg-white p-6 rounded-xl shadow-md text-center space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-800">
              Welcome, {user?.name || "User"}!
            </h1>
            <p className="text-sm text-gray-600">
              What would you like to do today?
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate("/create-room")}
              className="flex-1 bg-blue-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Create Room
            </button>
            <button
              onClick={() => navigate("/search-room")}
              className="flex-1 bg-gray-800 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-gray-900 transition"
            >
              Search Room
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;