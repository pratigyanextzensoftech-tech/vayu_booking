import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
// @ts-ignore
import "swiper/css";
// @ts-ignore
import "swiper/css/effect-fade";

import heroUsa from "@/assets/hero-usa-skyline.jpg";

// Lazy-load non-critical slides
const lazySlides = [
  () => import("@/assets/hero-canada-skyline.jpg"),
  () => import("@/assets/hero-airport-runway.jpg"),
  () => import("@/assets/hero-flight-clouds.jpg"),
];

const slides = [
  { img: heroUsa, alt: "Flights to USA - New York skyline with airplane" },
  { img: "", alt: "Flights to Canada - Toronto skyline with airplane" },
  { img: "", alt: "International airport runway at sunset" },
  { img: "", alt: "Long haul international flight above clouds" },
];

import { useState, useEffect } from "react";

export default function HeroSlider() {
  const [loadedSlides, setLoadedSlides] = useState(slides);

  useEffect(() => {
    // Load remaining slides after initial paint
    const timer = setTimeout(() => {
      Promise.all(lazySlides.map((fn) => fn())).then((modules) => {
        setLoadedSlides([
          slides[0],
          { img: modules[0].default, alt: slides[1].alt },
          { img: modules[1].default, alt: slides[2].alt },
          { img: modules[2].default, alt: slides[3].alt },
        ]);
      });
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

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
        {loadedSlides.map((slide, i) => (
          <SwiperSlide key={i}>
            {slide.img ? (
              <img
                src={slide.img}
                alt={slide.alt}
                className="w-full h-full object-cover"
                loading={i === 0 ? "eager" : "lazy"}
                {...(i === 0 ? { fetchPriority: "high" } as any : {})}
                decoding={i === 0 ? "sync" : "async"}
              />
            ) : (
              <div className="w-full h-full bg-primary" />
            )}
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
