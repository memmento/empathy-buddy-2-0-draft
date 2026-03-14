import "swiper/css";
import "swiper/css/pagination";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

type GuidanceCard = {
  title: string;
  body: string;
};

type GuidanceCardsProps = {
  cards: GuidanceCard[];
  onComplete: () => void;
};

export function GuidanceCards({ cards, onComplete }: GuidanceCardsProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const isLast = activeIndex === cards.length - 1;

  function handleSwiper(swiper: SwiperType) {
    setActiveIndex(swiper.activeIndex);
  }

  function handleSlideChange(swiper: SwiperType) {
    setActiveIndex(swiper.activeIndex);
  }

  return (
    <div className="guidance-cards-root flex flex-col items-center w-full max-w-sm mx-auto select-none">
      <Swiper
        modules={[Pagination]}
        pagination={{ clickable: true }}
        spaceBetween={16}
        slidesPerView={1}
        onSwiper={handleSwiper}
        onSlideChange={handleSlideChange}
        className="guidance-cards-swiper w-full"
      >
        {cards.map((card) => (
          <SwiperSlide key={card.title}>
            <div className="guidance-card-slide flex flex-col items-center justify-center px-6 pt-8 pb-12 min-h-[260px]">
              <div className="bg-card border border-border rounded-2xl shadow-sm w-full px-7 py-8 text-center">
                <h2 className="text-xl font-semibold text-card-foreground mb-3 leading-snug">
                  {card.title}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {card.body}
                </p>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="flex flex-col items-center gap-3 mt-1 w-full px-6 pb-4">
        {!isLast && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onComplete}
            data-ocid="guidance_cards.skip_button"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip
          </Button>
        )}
        {isLast && (
          <Button
            variant="default"
            size="lg"
            onClick={onComplete}
            data-ocid="guidance_cards.continue_button"
            className="w-full"
          >
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}

export default GuidanceCards;
