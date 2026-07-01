const TrackingCard = ({ item }) => {
  const { image, title, description } = item;

  return (
    <div className="bg-white rounded-[24px] p-8 flex items-center shadow-2xl">
      {/* Image */}
      <img
        src={image}
        alt={title}
        className="w-[200px] h-[200px] object-contain flex-shrink-0"
      />

      {/* 48px Gap */}
      <div className="w-12" />

      {/* Divider */}
      <div className="w-px h-[180px] bg-[#03464D]" />

      {/* 48px Gap */}
      <div className="w-12" />

      {/* Content */}
      <div className="max-w-3xl">
        <h3 className="text-[24px] font-extrabold text-[#03373D] mb-4">
          {title}
        </h3>

        <p className="text-[16px] leading-[26px] font-medium text-[#606060]">
          {description}
        </p>
      </div>
    </div>
  );
};

export default TrackingCard;
