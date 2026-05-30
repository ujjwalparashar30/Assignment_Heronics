import { useState } from "react";
import { MapContainer, TileLayer, Polyline, CircleMarker } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import syncData from "./data/synchronized_data.json";
import missionSummary from "./data/mission_summary.json";

interface TelemetryPoint {
  Image: string;
  Timestamp: string;
  Latitude: number;
  Longitude: number;
  Depth: number;
  Speed: number;
  Battery: number;
  Time_Diff_ms: number;
  signal_strength: number;
}

function getMarkerColor(point: TelemetryPoint, selectedPoint: TelemetryPoint | null) {
  if (selectedPoint?.Timestamp === point.Timestamp) return { stroke: "orange", fill: "orange" };
  if (point === syncData[0]) return { stroke: "green", fill: "green" };
  if (point === syncData[syncData.length - 1]) return { stroke: "red", fill: "red" };
  return { stroke: "black", fill: "white" };
}

export default function App() {
  const [selectedPoint, setSelectedPoint] = useState<TelemetryPoint | null>(null);

  const trajectoryCoords = syncData.map(
    (point) => [point.Latitude, point.Longitude] as [number, number]
  );

  const startPoint = syncData[0];
  const endPoint = syncData[syncData.length - 1];
  const mapCenter = [startPoint.Latitude, startPoint.Longitude] as [number, number];

  return (
    <div className="flex h-screen w-screen font-sans">

      {/* LEFT: Map */}
      <div className="flex-2 relative">
        <MapContainer center={mapCenter} zoom={17} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Polyline positions={trajectoryCoords} color="blue" weight={4} />

          {syncData.map((point, index) => {
            const colors = getMarkerColor(point as TelemetryPoint, selectedPoint);
            return (
              <CircleMarker
                key={index}
                center={[point.Latitude, point.Longitude]}
                radius={8}
                pathOptions={{
                  color: colors.stroke,
                  fillColor: colors.fill,
                  fillOpacity: 1
                }}
                eventHandlers={{
                  click: () => setSelectedPoint(point as TelemetryPoint),
                }}
              />
            );
          })}
        </MapContainer>
      </div>

      {/* RIGHT: Sidebar */}
      <div className="flex-1 bg-[#1e1e1e] text-white p-5 overflow-y-auto">
        <h2 className="text-xl font-bold">Ground Control Station</h2>
        <hr className="border-[#333] my-3" />

        {/* Mission Summary — always visible */}
        <div className="bg-[#2a2a2a] rounded-md p-3 mb-5">
          <h3 className="text-[#90caf9] font-semibold mb-3">Mission Summary</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-[#333] rounded p-2">
              <div className="text-[#aaa] text-xs">Duration</div>
              <div className="font-bold">{missionSummary["Mission Duration"]}</div>
            </div>
            <div className="bg-[#333] rounded p-2">
              <div className="text-[#aaa] text-xs">Distance</div>
              <div className="font-bold">{missionSummary["Total Distance Travelled (km)"]} km</div>
            </div>
            <div className="bg-[#333] rounded p-2">
              <div className="text-[#aaa] text-xs">Avg Speed</div>
              <div className="font-bold">{missionSummary["Average Speed (m/s)"]} m/s</div>
            </div>
            <div className="bg-[#333] rounded p-2">
              <div className="text-[#aaa] text-xs">Max Speed</div>
              <div className="font-bold">{missionSummary["Maximum Speed (m/s)"]} m/s</div>
            </div>
            <div className="bg-[#333] rounded p-2">
              <div className="text-[#aaa] text-xs">Packet Loss</div>
              <div className="font-bold">{missionSummary["Packet Loss (%)"]}%</div>
            </div>
            <div className="bg-[#333] rounded p-2">
              <div className="text-[#aaa] text-xs">Comm Status</div>
              <div className={`font-bold ${missionSummary["Communication Status"] === "EXCELLENT" ? "text-[#00e676]" : "text-[#ffb300]"}`}>
                {missionSummary["Communication Status"]}
              </div>
            </div>
          </div>
        </div>

        {/* Map legend */}
        <div className="flex gap-4 text-xs mt-3">
          <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 mr-1" />Start</span>
          <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500 mr-1" />End</span>
          <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-orange-400 mr-1" />Selected</span>
          <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-black border border-white mr-1" />Frame</span>
        </div>

        <hr className="border-[#333] mt-4 mb-4" />

        {!selectedPoint ? (
          <div className="mt-5 text-[#aaa]">
            <p>Select a point on the trajectory to view mission telemetry and synchronized camera data.</p>
            <p className="mt-3"><strong>Start:</strong> {startPoint.Latitude.toFixed(5)}, {startPoint.Longitude.toFixed(5)}</p>
            <p><strong>End:</strong> {endPoint.Latitude.toFixed(5)}, {endPoint.Longitude.toFixed(5)}</p>
          </div>
        ) : (
          <div className="mt-5">
            <h3 className="font-semibold text-base mb-2">Current Vehicle Status</h3>
            <ul className="list-none p-0 leading-loose text-sm">
              <li><strong>Timestamp:</strong> {new Date(selectedPoint.Timestamp).toLocaleTimeString()}</li>
              <li><strong>Latitude:</strong> {selectedPoint.Latitude.toFixed(6)}</li>
              <li><strong>Longitude:</strong> {selectedPoint.Longitude.toFixed(6)}</li>
              <li><strong>Depth:</strong> {selectedPoint.Depth} m</li>
              <li><strong>Speed:</strong> {selectedPoint.Speed} m/s</li>
              <li><strong>Battery:</strong> {selectedPoint.Battery}%</li>
              <li><strong>Signal Strength:</strong> {selectedPoint.signal_strength} dBm</li>
            </ul>

            <h3 className="font-semibold text-base mt-8 mb-2">Synchronized Camera</h3>
            <div className="bg-black p-2.5 rounded-md">
              <img
               src={`/frames/${selectedPoint.Image}`}
                alt={selectedPoint.Image}
                className="w-full rounded"
              />
              <p className="text-center text-xs text-[#aaa] mt-2">
                {selectedPoint.Image} — Sync Δt: {selectedPoint.Time_Diff_ms}ms
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}