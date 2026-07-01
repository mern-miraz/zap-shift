import { useRef, useState } from "react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import ReviewCard from "./ReviewCard";
import reviewsData from "./reviewsData";

const ChevronLeft = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const ChevronRight = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 18l6-6-6-6" />
  </svg>
);

const ReviewSlider = () => {
  const [activeIndex, setActiveIndex] = useState(1);
  const [hoveredBtn, setHoveredBtn] = useState(null);
  const swiperRef = useRef(null);

  const handlePrev = () => {
    swiperRef.current?.swiper.slidePrev();
  };

  const handleNext = () => {
    swiperRef.current?.swiper.slideNext();
  };

  const handleDotClick = (index) => {
    swiperRef.current?.swiper.slideTo(index + 1);
  };

  return (
    <div className="overflow-hidden py-16 px-4">
      {/* Slider */}
      <div className="relative">
        <Swiper
          ref={swiperRef}
          modules={[Navigation, Pagination, Autoplay]}
          slidesPerView={3}
          centeredSlides={true}
          spaceBetween={24}
          loop={true}
          speed={500}
          autoplay={{ delay: 3500, disableOnInteraction: false }}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          breakpoints={{
            0: { slidesPerView: 1, spaceBetween: 16 },
            768: { slidesPerView: 2, spaceBetween: 20 },
            1024: { slidesPerView: 3, spaceBetween: 24 },
          }}
          className="!overflow-visible"
        >
          {reviewsData.map((review) => (
            <SwiperSlide key={review.id} className="!h-auto">
              {({ isActive }) => (
                <ReviewCard review={review} isActive={isActive} />
              )}
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Controls Row */}
      <div className="flex items-center justify-center mt-8 max-w-5xl mx-auto px-4">
        {/* Nav Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrev}
            onMouseEnter={() => setHoveredBtn("prev")}
            onMouseLeave={() => setHoveredBtn(null)}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm"
            style={{
              background: hoveredBtn === "prev" ? "#CAEB66" : "#FFFFFF",
              color: "#1F2937",
            }}
          >
            <ChevronLeft />
          </button>
          <div className="flex items-center gap-2">
            {reviewsData.map((_, index) => (
              <button
                key={index}
                onClick={() => handleDotClick(index)}
                className="w-2 h-2 rounded-full transition-all duration-300"
                style={{
                  background: activeIndex === index ? "#1F2937" : "#94C6CB",
                  transform: activeIndex === index ? "scale(1.3)" : "scale(1)",
                }}
              />
            ))}
          </div>
          <button
            onClick={handleNext}
            onMouseEnter={() => setHoveredBtn("next")}
            onMouseLeave={() => setHoveredBtn(null)}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm"
            style={{
              background: hoveredBtn === "next" ? "#CAEB66" : "#FFFFFF",
              color: "#1F2937",
            }}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewSlider;
