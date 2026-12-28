import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/api";
import { socket } from "../socket.js";
import { subscribeToPush } from "../utils/subscribePush";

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

  const alertSentRef = useRef({ soon: false, now: false });
  const audioRef = useRef(null);

  const peopleAhead =
    myNumber !== null ? Math.max(0, myNumber - currentNumber) : null;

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

  // Alert: Sound (/ding.mp3) + Vibration when turn is close or arrives
  useEffect(() => {
    if (myNumber === null || !room?.code) return;

    if (peopleAhead > 5) {
      alertSentRef.current = { soon: false, now: false };
      return;
    }

    const playChime = () => {
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio("/ding.mp3");
        }
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {
          // Mobile browsers may block audio until user taps the page
        });
      } catch {
        // Ignore playback errors
      }
    };

    if (peopleAhead > 0 && peopleAhead <= 5 && !alertSentRef.current.soon) {
      alertSentRef.current.soon = true;
      playChime();
      navigator.vibrate?.([150, 80, 150]);
    }

    if (peopleAhead === 0 && !alertSentRef.current.now) {
      alertSentRef.current.now = true;
      playChime();
      navigator.vibrate?.([300, 100, 300, 100, 300]);
    }
  }, [peopleAhead, myNumber, room?.code]);

  // Keep mobile screen awake while actively tracking a queue
  useEffect(() => {
    if (!room?.code || !("wakeLock" in navigator)) return;

    let wakeLock = null;

    const requestWakeLock = async () => {
      try {
        wakeLock = await navigator.wakeLock.request("screen");
      } catch {
        // Ignore if unsupported or battery saver is active
      }
    };

    requestWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        requestWakeLock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      wakeLock?.release().catch(() => {});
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
      subscribeToPush().catch(() => {});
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
      alertSentRef.current = { soon: false, now: false };
    } catch (err) {
      setError(err.response?.data?.message);
    }
  };

  useEffect(() => {
    if (myNumber !== null && currentNumber > myNumber) {
      handleExit();
    }
  }, [currentNumber, myNumber]);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-zinc-200/80 p-7 sm:p-8 rounded-3xl shadow-sm space-y-6">
          {/* Header */}
          {!myNumber && (
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  Visitor
                </span>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
                  Search Room
                </h1>
              </div>
              <button
                onClick={() => navigate("/")}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 px-3.5 py-1.5 rounded-full border border-zinc-200 hover:border-zinc-300 transition-colors cursor-pointer"
              >
                Back
              </button>
            </div>
          )}

          {/* Search Form */}
          {!myNumber && (
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter room code (e.g. OPD101)"
                className="flex-1 bg-zinc-50 border border-zinc-200 rounded-full px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-zinc-900 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-800 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
              >
                {loading ? "..." : "Search"}
              </button>
            </form>
          )}

          {/* Feedback Messages */}
          {(error || message) && (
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
            </div>
          )}

          {/* Room Details */}
          {room && (
            <div className="space-y-5 pt-1">
              {peopleAhead === 0 && (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-700 animate-pulse">
                  It&apos;s your turn! Please proceed to the counter.
                </div>
              )}

              {peopleAhead !== null && peopleAhead > 0 && peopleAhead <= 5 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs sm:text-sm font-medium text-amber-800">
                  Get ready! Only {peopleAhead}{" "}
                  {peopleAhead === 1 ? "person" : "people"} ahead of you.
                </div>
              )}

              <div className="flex items-start justify-between gap-3 pb-4 border-b border-zinc-100">
                <div className="space-y-0.5">
                  <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
                    {room.name}
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Room Code:{" "}
                    <span className="font-semibold text-zinc-800">{code}</span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 capitalize">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {room.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-zinc-50 border border-zinc-200/80 p-5 rounded-2xl space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    Now Serving
                  </p>
                  <p className="text-3xl font-bold tracking-tight text-zinc-900">
                    #{currentNumber}
                  </p>
                </div>

                <div className="bg-emerald-50/80 border border-emerald-200/70 p-5 rounded-2xl space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold">
                    Your Token
                  </p>
                  <p className="text-3xl font-bold tracking-tight text-emerald-700">
                    {myNumber ? `#${myNumber}` : "-"}
                  </p>
                </div>
              </div>

              {myNumber ? (
                peopleAhead > 0 && (
                  <p className="text-sm text-center text-zinc-600 bg-zinc-50 border border-zinc-200/60 rounded-2xl py-2.5 px-4">
                    People ahead of you:{" "}
                    <span className="font-semibold text-zinc-900">
                      {peopleAhead}
                    </span>
                  </p>
                )
              ) : (
                <button
                  onClick={handleJoin}
                  className="w-full bg-emerald-600 text-white py-3 px-6 rounded-full text-sm font-medium hover:bg-emerald-700 active:scale-[0.99] transition-all shadow-sm shadow-emerald-600/20 cursor-pointer"
                >
                  Join Room
                </button>
              )}

              {myNumber && (
                <button
                  onClick={handleExit}
                  className="w-full bg-white text-zinc-600 border border-zinc-200 py-2.5 px-6 rounded-full text-sm font-medium hover:bg-zinc-50 hover:text-zinc-900 active:scale-[0.99] transition-all cursor-pointer"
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