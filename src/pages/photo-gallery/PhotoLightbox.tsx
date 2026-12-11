import { useEffect, useState } from "react";
import type { GalleryPhoto } from "./gallery-data.ts";
import {
  downloadSurveyPhotos,
  photoFileName,
} from "./gallery-download.ts";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DownloadIcon,
  ExpandIcon,
} from "./icons.tsx";

const PhotoLightbox = ({
  photos,
  activeIndex,
  onNavigate,
  onClose,
}: {
  photos: GalleryPhoto[];
  activeIndex: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
}) => {
  const photo = photos[activeIndex];
  const canGoPrevious = activeIndex > 0;
  const canGoNext = activeIndex < photos.length - 1;
  const [fullScreen, setFullScreen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (fullScreen) {
          setFullScreen(false);
        } else {
          onClose();
        }
      }

      if (event.key === "ArrowLeft" && activeIndex > 0) {
        onNavigate(activeIndex - 1);
      }

      if (event.key === "ArrowRight" && activeIndex < photos.length - 1) {
        onNavigate(activeIndex + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, photos.length, onClose, onNavigate, fullScreen]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Fetch the neighbouring full-size images ahead of the next click.
  useEffect(() => {
    if (photos.length < 2) return;

    for (const index of [activeIndex - 1, activeIndex + 1]) {
      const neighbour = photos[index];
      if (!neighbour) continue;

      const preload = new Image();
      preload.src = neighbour.src;
    }
  }, [activeIndex, photos]);

  if (!photo) return null;

  const filename = photoFileName(photo);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo preview: ${photo.container}`}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-cis-charcoal/90 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-y-auto rounded-lg bg-page lg:flex-row lg:overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-lg bg-cis-charcoal/70 text-white backdrop-blur transition-colors hover:bg-cis-charcoal/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        <div className="relative flex h-[40vh] shrink-0 items-center justify-center overflow-hidden bg-cis-charcoal lg:h-auto lg:min-h-[70vh] lg:flex-1 lg:shrink lg:p-8">
          <span
            aria-label={`Photo ${activeIndex + 1} of ${photos.length} in this survey`}
            className="absolute left-4 top-4 rounded-full bg-cis-charcoal/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur"
          >
            {activeIndex + 1} / {photos.length}
          </span>

          <img
            src={photo.src}
            alt={photo.caption}
            role="button"
            tabIndex={0}
            aria-label="View photo full screen"
            onClick={() => setFullScreen(true)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setFullScreen(true);
              }
            }}
            className="h-full w-full cursor-zoom-in object-cover focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 lg:h-auto lg:w-auto lg:max-h-[72vh] lg:max-w-full lg:object-contain"
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-cis-charcoal/60 text-white backdrop-blur lg:hidden"
          >
            <ExpandIcon className="h-4 w-4" />
          </span>

          {photos.length > 1 && (
            <>
              {canGoPrevious && (
                <button
                  type="button"
                  onClick={() => onNavigate(activeIndex - 1)}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cis-charcoal/60 text-white backdrop-blur transition-colors hover:bg-cis-charcoal/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <ChevronLeftIcon />
                </button>
              )}

              {canGoNext && (
                <button
                  type="button"
                  onClick={() => onNavigate(activeIndex + 1)}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cis-charcoal/60 text-white backdrop-blur transition-colors hover:bg-cis-charcoal/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <ChevronRightIcon />
                </button>
              )}
            </>
          )}
        </div>

        <aside className="flex w-full shrink-0 flex-col bg-page p-5 lg:w-80 lg:overflow-y-auto lg:p-6">
          <div className="pr-10">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              {photo.category}
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-ink">
              {photo.container}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {photo.jobReference}
            </p>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink">
            {photo.caption}
          </p>

          <dl className="mt-5 space-y-3 border-t border-line/10 pt-4 text-xs">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-muted">Client</dt>
              <dd className="text-right font-medium text-ink">{photo.client}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-muted">Location</dt>
              <dd className="text-right font-medium text-ink">
                {photo.location}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-muted">Surveyor</dt>
              <dd className="text-right font-medium text-ink">
                {photo.surveyor}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-muted">Captured</dt>
              <dd className="text-right font-medium text-ink">
                {photo.capturedAt}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-muted">Category</dt>
              <dd className="text-right font-medium text-ink">
                {photo.category}
              </dd>
            </div>
          </dl>

          <a
            href={photo.src}
            download={filename}
            className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-focus/20"
          >
            <DownloadIcon />
            Download photo
          </a>

          <button
            type="button"
            onClick={() => downloadSurveyPhotos(photos)}
            className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line/20 bg-page px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-surface focus:outline-none focus-visible:ring-4 focus-visible:ring-focus/20"
          >
            <DownloadIcon />
            Download survey ({photos.length})
          </button>

          <p className="mt-3 text-center text-[0.65rem] text-ink-muted/70">
            {activeIndex + 1} of {photos.length} photos in this survey
          </p>
        </aside>
      </div>

      {fullScreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full screen photo: ${photo.container}`}
          onClick={(event) => {
            event.stopPropagation();
            setFullScreen(false);
          }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-cis-charcoal p-4"
        >
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setFullScreen(false);
            }}
            aria-label="Close full screen photo"
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <CloseIcon className="h-5 w-5" />
          </button>

          <span className="absolute left-4 top-4 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white">
            {activeIndex + 1} / {photos.length}
          </span>

          {canGoPrevious && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onNavigate(activeIndex - 1);
              }}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <ChevronLeftIcon />
            </button>
          )}

          <img
            src={photo.src}
            alt={photo.caption}
            onClick={(event) => event.stopPropagation()}
            className="max-h-full max-w-full object-contain"
          />

          {canGoNext && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onNavigate(activeIndex + 1);
              }}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <ChevronRightIcon />
            </button>
          )}

          <p className="absolute inset-x-0 bottom-4 text-center text-xs text-white/70">
            {photo.caption} · {photo.container}
          </p>
        </div>
      )}
    </div>
  );
};

export default PhotoLightbox;
