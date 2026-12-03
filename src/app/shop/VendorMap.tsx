
"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Vendor = {
  id: number;
  name: string;
  category: string;
  current_location: string | null;
  latitude: number | null;
  longitude: number | null;
  is_available: boolean;
};

type VendorMapProps = {
  vendors: Vendor[];
};

const vendorIcon = new L.DivIcon({
  className: "vendor-map-marker",
  html: `<div style="
    background:#f97316;
    color:white;
    width:38px;
    height:38px;
    border-radius:50%;
    display:flex;
    align-items:center;
    justify-content:center;
    font-size:20px;
    border:3px solid white;
    box-shadow:0 3px 12px rgba(0,0,0,0.25);
  ">🛺</div>`,
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

function FitVendors({ vendors }: VendorMapProps) {
  const map = useMap();

  useEffect(() => {
    const validVendors = vendors.filter(
      (vendor) =>
        typeof vendor.latitude === "number" &&
        typeof vendor.longitude === "number"
    );

    if (validVendors.length > 0) {
      const bounds = L.latLngBounds(
        validVendors.map((vendor) => [
          vendor.latitude as number,
          vendor.longitude as number,
        ])
      );

      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [vendors, map]);

  return null;
}

export default function VendorMap({ vendors }: VendorMapProps) {
  const validVendors = vendors.filter(
    (vendor) =>
      typeof vendor.latitude === "number" &&
      typeof vendor.longitude === "number"
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
      <MapContainer
        center={[12.9716, 77.5946]}
        zoom={12}
        scrollWheelZoom={true}
        className="h-[450px] w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitVendors vendors={validVendors} />

        {validVendors.map((vendor) => (
          <Marker
            key={vendor.id}
            position={[
              vendor.latitude as number,
              vendor.longitude as number,
            ]}
            icon={vendorIcon}
          >
            <Popup>
              <div style={{ minWidth: "150px" }}>
                <strong>{vendor.name}</strong>
                <p>{vendor.category}</p>
                <p>
                  {vendor.is_available
                    ? "🟢 Available"
                    : "⚪ Unavailable"}
                </p>
                <p>{vendor.current_location || "Location updated on map"}</p>
                <a href={`/shop?vendor=${vendor.id}`}>
                  View vendor
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
