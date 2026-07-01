import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-markercluster";

import L from "leaflet";
import { useEffect } from "react";

// icons
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

//
// 🔥 COMPONENT: Auto zoom helper
//
const FlyToDistrict = ({ selected }) => {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      map.flyTo([selected.latitude, selected.longitude], 10, {
        duration: 1.5,
      });
    }
  }, [selected]);

  return null;
};

const CoverageMap = ({
  data,
  selectedDistrict,
  setSelectedDistrict,
  filterStatus,
}) => {
  const filteredData =
    filterStatus === "all"
      ? data
      : data.filter((item) => item.status === filterStatus);

  return (
    <div className="w-full h-[600px] rounded-xl overflow-hidden shadow-lg">
      <MapContainer
        center={[23.685, 90.3563]}
        zoom={7}
        className="w-full h-full"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* 🔥 CHANGE #1: Auto zoom */}
        <FlyToDistrict selected={selectedDistrict} />

        {/* 🔥 CHANGE #2: Cluster markers */}
        <MarkerClusterGroup>
          {filteredData.map((item, i) => (
            <Marker
              key={i}
              position={[item.latitude, item.longitude]}
              eventHandlers={{
                click: () => setSelectedDistrict(item),
              }}
            >
              <Popup>
                <div>
                  <h2 className="font-bold">{item.district}</h2>
                  <p>{item.region}</p>
                  <p>Status: {item.status}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
};

export default CoverageMap;
