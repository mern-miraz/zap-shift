import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import amazon from "../../../assets/brands/amazon.png";
import amazonVector from "../../../assets/brands/amazon_vector.png";
import casio from "../../../assets/brands/casio.png";
import moonstar from "../../../assets/brands/moonstar.png";
import randstat from "../../../assets/brands/randstad.png";
import star from "../../../assets/brands/star.png";
import starPeople from "../../../assets/brands/start_people.png";

const SalesTeam = () => {
  const images = [
    amazon,
    amazonVector,
    casio,
    moonstar,
    randstat,
    star,
    starPeople,
  ];
  return (
    <div className="mt-20 px-8">
      <h2 className="font-extrabold text-3xl text-[#03373D] text-center">
        We've helped thousands of sales teams
      </h2>
      <div className="mt-12">
        <Swiper
          modules={[Autoplay]}
          slidesPerView="auto"
          spaceBetween={40}
          loop={true}
          allowTouchMove={false}
          speed={5000}
          autoplay={{
            delay: 0,
            disableOnInteraction: false,
            pauseOnMouseEnter: false,
          }}
        >
          {[...images, ...images].map((image, index) => (
            <SwiperSlide key={index} className="!w-auto">
              <img
                src={image}
                alt="logo"
                className="h-10 w-auto object-contain"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

export default SalesTeam;
