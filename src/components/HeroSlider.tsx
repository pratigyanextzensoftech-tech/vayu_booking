import { useEffect, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
// @ts-ignore
import "swiper/css";
// @ts-ignore
import "swiper/css/effect-fade";

import heroUsa from "@/assets/hero-usa-skyline.jpg";
import heroCanada from "@/assets/hero-canada-skyline.jpg";
import heroRunway from "@/assets/hero-airport-runway.jpg";
import heroClouds from "@/assets/hero-flight-clouds.jpg";

const slides = [
  { img: heroUsa, alt: "Flights to USA - New York skyline with airplane" },
  { img: heroCanada, alt: "Flights to Canada - Toronto skyline with airplane" },
  { img: heroRunway, alt: "International airport runway at sunset" },
  { img: heroClouds, alt: "Long haul international flight above clouds" },
];

export default function HeroSlider() {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      <Swiper
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        autoplay={{ delay: 4500, disableOnInteraction: false }}
        loop
        speed={1200}
        className="w-full h-full"
      >
        {slides.map((slide, i) => (
          <SwiperSlide key={i}>
            <img
              src={slide.img}
              alt={slide.alt}
              className="w-full h-full object-cover"
              loading={i === 0 ? "eager" : "lazy"}
            />
          </SwiperSlide>
        ))}
      </Swiper>
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 z-10" style={{
        background: "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.75) 100%)"
      }} />
    </div>
  );
}
