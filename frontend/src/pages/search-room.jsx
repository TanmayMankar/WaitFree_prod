import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/api";
import { socket } from "../socket.js";

const SearchRoom = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [code, setCode] = useState("");
  const [currentNumber, setCurrentNumber] = useState(0);
  const [myNumber, setMyNumber] = useState(null);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchRoom = async (codeToFetch) => {
    const trimmedCode = codeToFetch?.trim();
    if (!trimmedCode) return;

    setLoading(true);
    setError("");
    setMessage("");
    try {
      // Switch to api.get(`/rooms/get?code=${trimmedCode}`) if your backend uses GET
      const res = await api.post("/room/getRoom", { code: trimmedCode });
      setRoom(res.data.room);
      setCurrentNumber(res.data.currentNumber);
      setMyNumber(res.data.myNumber);
    } catch (err) {
      setRoom(null);
      setCurrentNumber(0);
      setError(err.response?.data?.message || "Room not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location.state?.code) {
      setCode(location.state.code);
      fetchRoom(location.state.code);
    }
  }, [location.state]);


  useEffect(() => {
    const roomCode = room?.code;
    if (!roomCode) return;

    // Join the room's Socket.IO channel
    socket.emit("joinRoom", roomCode);

    // Live update when host clicks "Next Member"
    const handleQueueUpdate = ({ currentNumber, currentMemberName }) => {
      setCurrentNumber(currentNumber);
    };

    // Live notice when host deletes the room
    const handleRoomDeleted = ({ message }) => {
      setRoom(null);
      setCode("");
      setMessage("");
      setMyNumber(null);
      setError(message || "This room has been deleted by the host.");
    };

    socket.on("roomUpdated", handleQueueUpdate);
    socket.on("roomDeleted", handleRoomDeleted);

    // Cleanup when leaving the page or when roomCode changes
    return () => {
      socket.off("roomUpdated", handleQueueUpdate);
      socket.off("roomDeleted", handleRoomDeleted);
    };
  }, [room?.code]);

  const handleSearch = async (e) => {
    e.preventDefault();
    await fetchRoom(code);
  };

  const handleJoin = async () => {
    if (!room?._id) return;
    setError("");
    setMessage("");
    try {
      const res = await api.post("/room/join", { code: code });
      setMessage(res.data.message);
      await fetchRoom(room.code);
    } catch (err) {
      setError(err.response?.data?.message || "Could not join room");
    }
  };


  const handleExit = async () => {
    setError("");
    setMessage("");
    try {
      const res = await api.patch("/room/exit");
      setMessage(res.data.message);
      setRoom(null);
      setMyNumber(null);
    } catch (err) {
      setError(err.response?.data?.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white p-6 rounded-xl shadow-md space-y-5">

          {!myNumber && (
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-800">
                Search Room
              </h1>
                <button
                  onClick={() => navigate("/")}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Back
                </button>
            </div>
          )}
          {!myNumber && (

            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter Room Code (e.g. OPD101)"
                className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-900 disabled:opacity-60"
              >
                {loading ? "..." : "Search"}
              </button>
            </form>
          )}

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

          {room && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {room.name}
                  </h2>
                  <p className="text-xs text-gray-500">
                    Code: {code}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700 capitalize">
                  {room.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-xs text-blue-700 font-medium">
                    Now Serving
                  </p>
                  <p className="text-2xl font-bold text-blue-900">
                    #{currentNumber}
                  </p>
                </div>

                <div className="bg-green-50 p-3 rounded-lg">
                  <p className="text-xs text-green-700 font-medium">
                    Your Token
                  </p>
                  <p className="text-2xl font-bold text-green-900">
                    {myNumber
                      ? `#${myNumber}`
                      : "-"}
                  </p>
                </div>
              </div>

              {myNumber ? (
                <p className="text-sm text-center text-gray-700">
                  People ahead of you:{myNumber - currentNumber}
                  <span className="font-semibold">{room.peopleAhead}</span>
                </p>
              ) : (
                <button
                  onClick={handleJoin}
                  className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700"
                >
                  Join Room
                </button>
              )}

              {myNumber && (
                <button
                  onClick={handleExit}
                  className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-200"
                >
                  Exit Room
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default SearchRoom;