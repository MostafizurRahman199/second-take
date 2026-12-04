'use client';

import * as React from 'react';
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

export type CarouselApi = UseEmblaCarouselType[1];

interface CarouselContextValue {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0];
  api: CarouselApi;
  scrollPrev: () => void;
  scrollNext: () => void;
  selectedIndex: number;
  scrollSnaps: number[];
  scrollTo: (index: number) => void;
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

export function useCarousel() {
  const ctx = React.useContext(CarouselContext);
  if (!ctx) throw new Error('useCarousel must be used within <Carousel>');
  return ctx;
}

interface CarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  autoplayDelay?: number;
}

export function Carousel({
  autoplayDelay = 4200,
  className,
  children,
  ...props
}: CarouselProps) {
  const autoplayPlugin = React.useRef(
    Autoplay({
      delay: autoplayDelay,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    }),
  );

  const [carouselRef, api] = useEmblaCarousel(
    {
      loop: true,
      align: 'start',
      duration: 28,
      dragFree: false,
    },
    [autoplayPlugin.current],
  );

  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([]);

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = React.useCallback(() => {
    api?.scrollNext();
  }, [api]);

  const scrollTo = React.useCallback(
    (index: number) => {
      api?.scrollTo(index);
    },
    [api],
  );

  React.useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setSelectedIndex(api.selectedScrollSnap());
    };

    setScrollSnaps(api.scrollSnapList());
    onSelect();

    api.on('reInit', () => {
      setScrollSnaps(api.scrollSnapList());
      onSelect();
    });
    api.on('select', onSelect);

    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api,
        scrollPrev,
        scrollNext,
        selectedIndex,
        scrollSnaps,
        scrollTo,
      }}
    >
      <div
        className={clsx('embla-root', className)}
        role="region"
        aria-roledescription="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

export function CarouselContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { carouselRef } = useCarousel();
  return (
    <div ref={carouselRef} className="embla-viewport">
      <div className={clsx('embla-container', className)} {...props}>
        {children}
      </div>
    </div>
  );
}

export function CarouselItem({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      className={clsx('embla-slide', className)}
      {...props}
    />
  );
}

export function CarouselPrevious({ className }: { className?: string }) {
  const { scrollPrev } = useCarousel();
  return (
    <button
      type="button"
      className={clsx('arrow-btn', className)}
      aria-label="Previous film"
      onClick={scrollPrev}
    >
      <ChevronLeft size={16} />
    </button>
  );
}

export function CarouselNext({ className }: { className?: string }) {
  const { scrollNext } = useCarousel();
  return (
    <button
      type="button"
      className={clsx('arrow-btn', className)}
      aria-label="Next film"
      onClick={scrollNext}
    >
      <ChevronRight size={16} />
    </button>
  );
}

export function CarouselDots({ titles }: { titles?: string[] }) {
  const { scrollSnaps, selectedIndex, scrollTo } = useCarousel();
  return (
    <div className="dots" role="tablist" aria-label="Reel slides">
      {scrollSnaps.map((_, idx) => (
        <button
          key={idx}
          type="button"
          className={`dot ${idx === selectedIndex ? 'active' : ''}`}
          aria-label={titles?.[idx] ? `Show ${titles[idx]}` : `Slide ${idx + 1}`}
          aria-selected={idx === selectedIndex}
          onClick={() => scrollTo(idx)}
        />
      ))}
    </div>
  );
}

