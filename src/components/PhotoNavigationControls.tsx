import { motion } from "framer-motion";

interface PhotoNavigationControlsProps {
  currentIndex: number;
  totalCount: number;
  flipped: boolean;
  onNavigate: (direction: "prev" | "next") => void;
  onFlip: () => void;
}

const ARROW_BUTTON_CLASS =
  "w-11 h-11 rounded flex items-center justify-center cursor-pointer hover:bg-[var(--parchment-dark)] disabled:opacity-30 disabled:cursor-default disabled:hover:bg-transparent";

const Arrow = ({ path }: { path: string }) => (
  <svg
    viewBox="0 0 20 20"
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={path} />
  </svg>
);

const PhotoNavigationControls = ({
  currentIndex,
  totalCount,
  flipped,
  onNavigate,
  onFlip,
}: PhotoNavigationControlsProps) => (
  <motion.div
    className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[102] flex items-center gap-1.5 p-1.5 rounded-md text-lg whitespace-nowrap bg-[var(--parchment-light)] text-[var(--brown-dark)] shadow-lg"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.3, delay: 0.1 }}
  >
    {totalCount > 1 && (
      <>
        <button
          className={ARROW_BUTTON_CLASS}
          onClick={() => onNavigate("prev")}
          disabled={currentIndex === 0}
          aria-label="Previous photo"
        >
          <Arrow path="M12 4l-6 6 6 6" />
        </button>
        <span className="min-w-[70px] text-center lining-nums tabular-nums">
          {currentIndex + 1} of {totalCount}
        </span>
        <button
          className={ARROW_BUTTON_CLASS}
          onClick={() => onNavigate("next")}
          disabled={currentIndex === totalCount - 1}
          aria-label="Next photo"
        >
          <Arrow path="M8 4l6 6-6 6" />
        </button>
      </>
    )}
    <button
      className="h-11 min-w-[122px] px-4 rounded cursor-pointer text-[var(--parchment-light)] bg-[var(--airmail-red)] hover:bg-[var(--airmail-red-dark)]"
      onClick={onFlip}
    >
      {flipped ? "See photo" : "Turn over"}
    </button>
  </motion.div>
);

export default PhotoNavigationControls;
