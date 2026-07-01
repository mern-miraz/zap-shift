import reviewImage from "../../../assets/customer-top.png";
const ReviewHeader = () => {
  return (
    <div className="flex flex-col items-center text-center flex-1">
      <img src={reviewImage} alt="Review" />

      <h2 className="font-extrabold text-heading text-head mt-6 leading-10">
        What our customers are saying
      </h2>

      <p className="text-body mt-6 max-w-3xl">
        Enhance posture, mobility, and well-being effortlessly with Posture Pro.
        Achieve proper alignment, reduce pain, and strengthen your body with
        ease!
      </p>
    </div>
  );
};

export default ReviewHeader;
