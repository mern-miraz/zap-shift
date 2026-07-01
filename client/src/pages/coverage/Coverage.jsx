import { useEffect, useState } from "react";
import CoverageMap from "./CoverageMap";

const Coverage = () => {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedDistrict, setSelectedDistrict] = useState(null);

  // load data
  useEffect(() => {
    fetch("/data/warehouses.json")
      .then((res) => res.json())
      .then(setData);
  }, []);

  // 🔥 SEARCH FILTER
  const filteredBySearch = data.filter((item) =>
    item.district.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* LEFT SIDEBAR */}
      <div className="col-span-1 space-y-3">
        <h1 className="text-xl font-bold">We are available in 64 districts</h1>

        {/* 🔥 SEARCH BOX */}
        <input
          className="w-full border p-2 rounded"
          placeholder="Search district..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* 🔥 FILTER */}
        <select
          className="w-full border p-2 rounded"
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        {/* 🔥 LIST */}
        <div className="h-[400px] overflow-y-auto space-y-2">
          {filteredBySearch.map((item, i) => (
            <div
              key={i}
              onClick={() => setSelectedDistrict(item)}
              className={`p-2 border rounded cursor-pointer hover:bg-gray-100 ${
                selectedDistrict?.district === item.district
                  ? "bg-blue-100"
                  : ""
              }`}
            >
              <p className="font-semibold">{item.district}</p>
              <p className="text-sm text-gray-500">{item.region}</p>
            </div>
          ))}
        </div>
      </div>

      {/* MAP */}
      <div className="col-span-3">
        <CoverageMap
          data={filteredBySearch}
          selectedDistrict={selectedDistrict}
          setSelectedDistrict={setSelectedDistrict}
          filterStatus={filterStatus}
        />
      </div>
    </div>
  );
};

export default Coverage;
