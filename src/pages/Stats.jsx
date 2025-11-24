import React, { useEffect, useState } from "react";
import { formatDateIT } from "../utils";

const Stats = () => {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [roomId, setRoomId] = useState("");
  const [isTeamLeader, setIsTeamLeader] = useState("");

  const [results, setResults] = useState([]);

  const doSearch = async () => {
    const res = await window.electron.bookingsStore.searchBookings({
      name,
      date,
      roomId,
      isTeamLeader
    });

    setResults(res);
  };

  useEffect(() => {
    doSearch();
  }, [name, date, roomId, isTeamLeader]);

  return (
    <div className="p-8 max-w-5xl mx-auto h-full flex flex-col">

      {/* --- TITLE --- */}
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        🔍 Ricerca Prenotazioni
      </h1>

      {/* --- SEARCH PANEL --- */}
      <div className=" rounded-2xl shadow-lg p-6 mb-6">
        <div className="grid grid-cols-3 gap-6">

          {/* NAME */}
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-gray-700 mb-1">
              Nome ospite
            </label>
            <input
              type="text"
              placeholder="es. Mario Rossi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="p-2 rounded-sm bg-gray-50 hover:bg-gray-100 transition focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none"
            />
          </div>

          {/* DATE */}
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-gray-700 mb-1">
              Data
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="p-2 rounded-sm bg-gray-50 hover:bg-gray-100 transition focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none"
            />
          </div>

          {/* ROOM */}
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-gray-700 mb-1">
              Stanza
            </label>
            <input
              type="text"
              placeholder="es. A1, B2…"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="p-2 rounded-sm bg-gray-50 hover:bg-gray-100 transition focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none"
            />
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isTeamLeader === "true"}
              onChange={(e) => setIsTeamLeader(e.target.checked ? "true" : "")}
            />
            Capo squadra
          </label>

        </div>
        <div className="flex justify-end">

          <button onClick={() => { setName(""); setDate(""); setRoomId(""); setIsTeamLeader("") }} className=" mt-4 bg-blue-500 hover:bg-blue-600 transition text-white font-semibold py-2 px-4 rounded-sm">reset</button>
        </div>
      </div>

      <h2 className="text-xl font-semibold mb-4 text-gray-800">
        Risultati ({results.length})
      </h2>
      {/* --- RESULTS --- */}
      <div className="grow overflow-auto">

        {results.length === 0 && (
          <div className="text-gray-500 italic text-center p-4">
            Nessuna prenotazione trovata…
          </div>
        )}

        <div className="space-y-4">
          {results.map((r) => (
            <div
              key={r.id}
              className="p-5 bg-white border rounded-2xl shadow hover:shadow-lg transition"
            >
              {/* TOP ROW */}
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xl font-bold text-gray-800">
                    {r.name}
                  </div>



                </div>

                <div className="flex  items-end gap-2">

                  <span className={`self-start text-[12px] ${r.isTeamLeader ? "bg-amber-700" : "bg-blue-700"} rounded-sm text-white flex items-center justify-center p-1`}>{r.isTeamLeader ? "Capo squadra" : "Operaio"}</span>

                  {/* ROOM BADGE */}
                  <div className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-600">
                    Stanza {r.roomId}
                  </div>
                </div>
              </div>

              {/* DATES */}
              <div className="mt-3 text-gray-700 flex items-center gap-2">
                <span className="font-medium">🗓 Dal:</span> {formatDateIT(r.start_date)}
                <span className="mx-2 text-gray-400">→</span>
                <span className="font-medium">Al:</span> {formatDateIT(r.end_date)}
              </div>

              {/* NOTES */}
              {r.notes && (
                <div className="mt-3 p-3 bg-gray-50 rounded-xl border text-sm text-gray-600 italic">
                  {r.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Stats;
