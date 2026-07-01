import {
  FaBoxesPacking,
  FaBuilding,
  FaEarthAsia,
  FaMoneyBillWave,
  FaRotateLeft,
  FaTruckFast,
} from "react-icons/fa6";

const icons = [
  FaTruckFast,
  FaEarthAsia,
  FaBoxesPacking,
  FaMoneyBillWave,
  FaBuilding,
  FaRotateLeft,
];

const OurServicesCard = ({ service, index }) => {
  const Icon = icons[index];

  return (
    <div className="bg-white rounded-xl p-6 md:p-8 text-center transition-all duration-300 hover:bg-[#CAEB66] hover:-translate-y-1 cursor-pointer">
      <div className="w-22 h-22 rounded-full bg-gradient-to-r from-[#EEEDFC] to-[#F5F4FF] flex items-center justify-center mx-auto">
        <Icon size={40} className="text-xl text-[#03373D]" />
      </div>

      <h3 className="mt-6 text-2xl font-bold text-[#03373D]">
        {service.title}
      </h3>

      <p className="mt-4 font-medium text-base text-[#606060] leading-relaxed">
        {service.description}
      </p>
    </div>
  );
};

export default OurServicesCard;
