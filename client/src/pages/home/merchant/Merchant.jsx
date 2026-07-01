import merchantBg from "../../../assets/be-a-merchant-bg.png";
import location from "../../../assets/location-merchant.png";

const Merchant = () => {
  return (
    <div>
      <div
        className=" p-20 rounded-4xl mb-16 bg-[#03373D] bg-no-repeat"
        style={{ backgroundImage: `url(${merchantBg})` }}
      >
        <div className="hero-content flex-col lg:flex-row-reverse">
          <img src={location} className="max-w-sm rounded-lg shadow-2xl" />
          <div>
            <h1 className="text-[40px] font-extrabold text-white">
              Merchant and Customer Satisfaction is Our First Priority
            </h1>
            <p className="py-6 text-[#DADADA] font-medium text-base leading-6.5">
              We offer the lowest delivery charge with the highest value along
              with 100% safety of your product. Pathao courier delivers your
              parcels in every corner of Bangladesh right on time.
            </p>
            <button className="urbanist btn bg-[#CAEB66] rounded-full text-[#1F1F1F] font-bold text-xl py-4 px-8 outline-0">
              Become a Merchant
            </button>
            <button className="btn ms-4 rounded-full !bg-transparent !border-[#CAEB66] text-[#CAEB66] shadow-none">
              Earn with ZapShift Courier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Merchant;
