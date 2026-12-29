import { useId, useLayoutEffect, useRef } from "react";
import type { Photo } from "../../types/photo";
import { getPhotoDate, getPhotoPlace } from "../../utils/photoDetails";

const MIN_FONT_SIZE = 16;

interface PostcardBackProps {
  photo: Photo;
  width: number;
  height: number;
  maxFontSize: number;
}

const PostcardBack = ({
  photo,
  width,
  height,
  maxFontSize,
}: PostcardBackProps) => {
  const wordsRef = useRef<HTMLDivElement>(null);
  const ringId = useId();

  const place = getPhotoPlace(photo);
  const date = getPhotoDate(photo);
  const title = photo.title?.trim();
  const note = photo.description?.trim();
  const hasWords = Boolean(title || note);

  const placeLine =
    place && (hasWords ? `${place.name}, ${place.country}` : place.country);
  const lines = [placeLine, date?.long].filter(Boolean);

  // Use the largest writing that fits the card
  useLayoutEffect(() => {
    let cancelled = false;

    const fitWords = () => {
      const words = wordsRef.current;
      if (!words || cancelled) return;
      for (let size = maxFontSize; size >= MIN_FONT_SIZE; size--) {
        words.style.fontSize = `${size}px`;
        if (words.scrollHeight <= words.clientHeight + 1) break;
      }
    };

    fitWords();
    // The handwriting font may arrive after the first render
    void document.fonts.load("600 20px Caveat").then(fitWords, () => {});

    return () => {
      cancelled = true;
    };
  }, [title, note, width, height, maxFontSize]);

  return (
    <div className="postcard-paper">
      <div className="postcard-words" ref={wordsRef}>
        <span className="postcard-stamp-gap" />
        {title && <p className="postcard-title">{title}</p>}
        {note && <p className="postcard-note">{note}</p>}
        {!hasWords && (
          <p className="postcard-greeting">
            Greetings from <strong>{place?.name ?? "the road"}</strong>
          </p>
        )}
      </div>

      <div className="postcard-side">
        <div className="postcard-stamps">
          <div className="postcard-stamp">
            <img src={photo.url} alt="" draggable={false} />
          </div>
          <svg
            className="postcard-postmark"
            viewBox="0 0 200 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <circle cx="50" cy="50" r="46" />
            <circle cx="50" cy="50" r="28" />
            <path
              id={ringId}
              d="M16.5 50a33.5 33.5 0 1 1 67 0a33.5 33.5 0 1 1 -67 0"
              stroke="none"
            />
            <g
              fill="currentColor"
              stroke="none"
              fontWeight="600"
              textAnchor="middle"
            >
              <text fontSize="12.5">
                <textPath href={`#${ringId}`} startOffset="25%">
                  {place?.name}
                </textPath>
              </text>
              {date ? (
                <>
                  <text x="50" y="48" fontSize="14">
                    {date.dayAndMonth}
                  </text>
                  <text x="50" y="63" fontSize="14">
                    {date.year}
                  </text>
                </>
              ) : (
                <text x="50" y="54" fontSize="14">
                  {place?.country}
                </text>
              )}
            </g>
            <path d="M100 26q12-7 24 0t24 0 24 0 24 0M100 42q12-7 24 0t24 0 24 0 24 0M100 58q12-7 24 0t24 0 24 0 24 0M100 74q12-7 24 0t24 0 24 0 24 0" />
          </svg>
        </div>

        <div className="postcard-lines">
          {lines.map((line) => (
            <p key={line} className="postcard-line">
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PostcardBack;
