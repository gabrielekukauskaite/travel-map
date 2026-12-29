import PhotoNavigationControls from "./PhotoNavigationControls";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Photo } from "../types/photo";
import Postcard from "./photoCard/Postcard";

const SWIPE_DISTANCE = 50;

type Direction = "prev" | "next";

interface ExpandedPhotoViewProps {
  photo: Photo;
  startPosition: { top: number; left: number } | null;
  clusterPhotos: Photo[];
  currentIndex: number;
  onClose: () => void;
  onIndexChange?: (index: number) => void;
}

const slideVariants = {
  enter: (direction: Direction | null) => ({
    x: direction === "prev" ? -100 : direction === "next" ? 100 : 0,
    opacity: direction ? 0 : 1,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: Direction | null) => ({
    x: direction === "prev" ? 100 : direction === "next" ? -100 : 0,
    opacity: 0,
  }),
};

const ExpandedPhotoView = ({
  photo,
  startPosition,
  clusterPhotos,
  currentIndex,
  onClose,
  onIndexChange,
}: ExpandedPhotoViewProps) => {
  const slides = clusterPhotos.length > 0 ? clusterPhotos : [photo];
  const clampedIndex = Math.max(0, Math.min(currentIndex, slides.length - 1));
  const currentPhoto = slides[clampedIndex] ?? photo;

  const [direction, setDirection] = useState<Direction | null>(null);
  const [flipped, setFlipped] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleFlip = () => setFlipped((value) => !value);

  const handleNavigate = (dir: Direction) => {
    const newIndex = dir === "prev" ? clampedIndex - 1 : clampedIndex + 1;
    if (!onIndexChange || newIndex < 0 || newIndex >= slides.length) return;
    setDirection(dir);
    setFlipped(false);
    onIndexChange(newIndex);
  };

  // Take focus from the map, which would otherwise pan with the arrow keys
  useEffect(() => dialogRef.current?.focus(), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handleNavigate("prev");
      if (e.key === "ArrowRight") handleNavigate("next");
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const handleTouchStart = (e: TouchEvent) => {
    const { clientX: x, clientY: y } = e.touches[0];
    touchStartRef.current = { x, y };
  };

  const handleTouchEnd = (e: TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
    handleNavigate(dx > 0 ? "prev" : "next");
  };

  // Calculate initial position offset from center
  const initialPos = startPosition
    ? {
        x: startPosition.left - window.innerWidth / 2,
        y: startPosition.top - window.innerHeight / 2,
      }
    : { x: 0, y: 0 };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={currentPhoto.title || "Photo"}
      tabIndex={-1}
      className="outline-none"
    >
      <motion.div
        className="fixed inset-0 z-[100] bg-[var(--brown-dark)]/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
      />

      <motion.div
        className="fixed z-[101] top-[calc(50%-30px)] left-1/2 -translate-x-1/2 -translate-y-1/2"
        initial={{
          x: initialPos.x,
          y: initialPos.y,
          scale: startPosition ? 0.5 : 0.9,
          opacity: startPosition ? 1 : 0,
        }}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentPhoto.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            <Postcard
              photo={currentPhoto}
              flipped={flipped}
              onFlip={handleFlip}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <motion.button
        className="fixed top-4 right-4 z-[102] w-11 h-11 rounded-md flex items-center justify-center cursor-pointer shadow-lg text-[var(--brown-dark)] bg-[var(--parchment-light)] hover:bg-[var(--parchment-dark)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-label="Close"
      >
        <svg
          viewBox="0 0 20 20"
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 4l12 12M16 4L4 16" />
        </svg>
      </motion.button>

      <PhotoNavigationControls
        currentIndex={clampedIndex}
        totalCount={slides.length}
        flipped={flipped}
        onNavigate={handleNavigate}
        onFlip={handleFlip}
      />
    </div>
  );
};

export default ExpandedPhotoView;
