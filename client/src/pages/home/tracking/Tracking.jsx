import trackingImg from "../../../assets/live-tracking.png";
import safeDeliveryImg from "../../../assets/safe-delivery.png";
import TrackingCard from "./TrackingCard";

const Tracking = () => {
  const trackingData = [
    {
      id: 1,
      image: trackingImg,
      title: "Live Parcel Tracking",
      description:
        "Stay updated in real-time with our live parcel tracking feature. From pick-up to delivery, monitor your shipment's journey and get instant status updates for complete peace of mind.",
    },
    {
      id: 2,
      image: safeDeliveryImg,
      title: "100% Safe Delivery",
      description:
        "We ensure your parcels are handled with the utmost care and delivered securely to their destination. Our reliable process guarantees safe and damage-free delivery every time.",
    },
    {
      id: 3,
      image: safeDeliveryImg,
      title: "24/7 Call Center Support",
      description:
        "Our dedicated support team is available around the clock to assist you with any questions, updates, or delivery concerns—anytime you need us.",
    },
  ];

  return (
    <section className="my-20">
      {/* Top Dotted Divider */}
      <div
        className="border-t-2 border-dashed"
        style={{ borderColor: "#03464D" }}
      />

      <div className="my-20 space-y-6">
        {trackingData.map((item) => (
          <TrackingCard key={item.id} item={item} />
        ))}
      </div>

      <div
        className="border-t-2 border-dashed"
        style={{ borderColor: "#03464D" }}
      />
    </section>
  );
};

export default Tracking;
