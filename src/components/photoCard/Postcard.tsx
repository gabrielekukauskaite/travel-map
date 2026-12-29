import "./Postcard.css";
import { useState, type CSSProperties } from "react";
import { useWindowSize } from "@uidotdev/usehooks";
import type { Photo } from "../../types/photo";
import PostcardBack from "./PostcardBack";

const PHONE_WIDTH = 640;
const COMPACT_CARD_WIDTH = 640;

/** Fit the card to the window, leaving room for the controls below it. */
const getLayout = (
  windowWidth: number,
  windowHeight: number,
  photoRatio: number,
) => {
  const isPhone = windowWidth < PHONE_WIDTH;
  const edge = isPhone ? 7 : 11;
  const mat = isPhone ? 5 : 9;
  const border = 2 * (edge + mat);

  const maxWidth = windowWidth * (isPhone ? 0.94 : 0.86) - border;
  const maxHeight = windowHeight - (isPhone ? 190 : 150) - border;
  const photoWidth = Math.max(0, Math.min(maxWidth, maxHeight * photoRatio));

  const width = photoWidth + border;
  const height = photoWidth / photoRatio + border;
  const isTall = photoRatio < 1;
  const isCompact = !isTall && width < COMPACT_CARD_WIDTH;

  let pad = isPhone ? 18 : Math.min(38, width * 0.05);
  let stamp = Math.min(130, width * 0.13);
  if (isTall) {
    stamp = isPhone ? 74 : 104;
  } else if (isCompact) {
    pad = Math.max(12, width * 0.04);
    stamp = width * 0.14;
  }

  return {
    width,
    height,
    isTall,
    isCompact,
    maxFontSize: isPhone ? 30 : 38,
    style: {
      width,
      height,
      "--edge": `${edge}px`,
      "--mat": `${mat}px`,
      "--pad": `${pad}px`,
      "--stamp": `${stamp}px`,
    } as CSSProperties,
  };
};

interface PostcardProps {
  photo: Photo;
  flipped: boolean;
  onFlip: () => void;
}

const Postcard = ({ photo, flipped, onFlip }: PostcardProps) => {
  const windowSize = useWindowSize();
  const [imageLoaded, setImageLoaded] = useState(false);
  // Corrected to the exact shape once the image has loaded
  const [photoRatio, setPhotoRatio] = useState(
    photo.orientation === "landscape" ? 3 / 2 : 2 / 3,
  );

  const { width, height, isTall, isCompact, maxFontSize, style } = getLayout(
    windowSize.width ?? window.innerWidth,
    windowSize.height ?? window.innerHeight,
    photoRatio,
  );

  const className = [
    "postcard",
    flipped && "is-flipped",
    isTall && "is-tall",
    isCompact && "is-compact",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className} style={style} onClick={onFlip}>
      <div className="postcard-turner">
        <div className="postcard-face postcard-front" aria-hidden={flipped}>
          <div className="postcard-paper">
            <img
              src={photo.url}
              alt={photo.title || "Photo"}
              style={{ visibility: imageLoaded ? "visible" : "hidden" }}
              onContextMenu={(e) => e.preventDefault()}
              onLoad={({ currentTarget: img }) => {
                setPhotoRatio(img.naturalWidth / img.naturalHeight);
                setImageLoaded(true);
              }}
              onError={() => setImageLoaded(true)}
              draggable={false}
            />
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-[var(--brown-medium)] border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
        </div>

        <div className="postcard-face postcard-back" aria-hidden={!flipped}>
          <PostcardBack
            photo={photo}
            width={width}
            height={height}
            maxFontSize={maxFontSize}
          />
        </div>
      </div>
    </div>
  );
};

export default Postcard;
