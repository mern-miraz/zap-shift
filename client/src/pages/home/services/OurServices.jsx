import { useEffect, useState } from "react";
import OurServicesCard from "./OurServicesCard";

const OurServices = () => {
  const [services, setServices] = useState([]);

  useEffect(() => {
    fetch("/data/services.json")
      .then((res) => res.json())
      .then((data) => setServices(data));
  }, []);

  return (
    <section className="bg-[#03373D] rounded-4xl py-24 px-8 md:px-16 lg:px-24">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white">
            Our Services
          </h2>

          <p className="mt-5 text-gray-300 text-lg leading-relaxed">
            Enjoy fast, reliable parcel delivery with real-time tracking and
            zero hassle. From personal packages to business shipments — we
            deliver on time, every time.
          </p>
        </div>

        <div className="grid gap-6 mt-14 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <OurServicesCard key={index} service={service} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurServices;
