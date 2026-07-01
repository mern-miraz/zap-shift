const QuoteIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14 22H8C8 16 10 12 16 10L17.5 12.5C14.5 14 13.5 16 14 18V22ZM28 22H22C22 16 24 12 30 10L31.5 12.5C28.5 14 27.5 16 28 18V22ZM8 24H16V32H8V24ZM22 24H30V32H22V24Z"
      fill="#C3DFE2"
    />
  </svg>
);

const ReviewCard = ({ review, isActive }) => {
  return (
    <div
      className={`bg-white rounded-3xl p-8 shadow-md flex flex-col gap-0 h-full transition-all duration-300 ${
        isActive ? "opacity-100 scale-100" : "opacity-40 blur-[2px] scale-95"
      }`}
      style={{ minHeight: "320px" }}
    >
      {/* Quote Icon */}
      <div className="mb-2">
        <QuoteIcon />
      </div>

      {/* Review Description */}
      <p
        className="text-base font-medium leading-6 mb-6"
        style={{ color: "#4B5563", lineHeight: "24px" }}
      >
        {review.review}
      </p>

      {/* Dashed Divider */}
      <hr className="mb-6 border-dashed" style={{ borderColor: "#1F2937" }} />

      {/* Profile Section */}
      <div className="flex items-center gap-4 mt-auto">
        <img
          src={review.image}
          alt={review.name}
          className="w-12 h-12 rounded-full object-cover flex-shrink-0"
        />
        <div className="flex flex-col gap-2">
          <p
            className="text-xl font-extrabold leading-none"
            style={{ color: "#1F2937" }}
          >
            {review.name}
          </p>
          <p className="text-base font-medium" style={{ color: "#4B5563" }}>
            {review.designation}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;
