import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { GalleryCategory, GalleryPhoto } from "./gallery-data.ts";
import { galleryCategories } from "./gallery-data.ts";
import type {
  GalleryCategoryFilter,
  GalleryJob,
} from "./gallery-service.ts";
import {
  GALLERY_PAGE_SIZE,
  fetchPhotoGroups,
  getGalleryClients,
} from "./gallery-service.ts";
import { ChevronDownIcon, DownloadIcon, ExpandIcon, SearchIcon } from "./icons.tsx";
import { downloadSurveyPhotos } from "./gallery-download.ts";
import PhotoLightbox from "./PhotoLightbox.tsx";

const clientOptions = getGalleryClients();

interface GallerySnapshot {
  /** Filter combination this page belongs to. */
  key: string;
  jobs: GalleryJob[];
  nextCursor: string | null;
  totalJobs: number;
  totalUnits: number;
  totalPhotos: number;
}

const EMPTY_JOBS: GalleryJob[] = [];
const EMPTY_PHOTOS: GalleryPhoto[] = [];

const formatGalleryDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const PhotoCard = ({
  photo,
  onOpen,
  moreCount = 0,
}: {
  photo: GalleryPhoto;
  onOpen: () => void;
  moreCount?: number;
}) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={
        moreCount > 0
          ? `${photo.container} — ${photo.caption} (+${moreCount} more photos)`
          : `${photo.container} — ${photo.caption}`
      }
      className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-line/15 bg-surface text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      {!loaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-line/10"
        />
      )}

      <img
        src={photo.thumb}
        alt={photo.caption}
        loading="lazy"
        decoding="async"
        width={480}
        height={360}
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />

      <span className="absolute left-2 top-2 rounded bg-cis-charcoal/65 px-1.5 py-0.5 text-[0.6rem] font-semibold text-white backdrop-blur">
        {photo.category}
      </span>

      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md bg-cis-charcoal/60 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
        <ExpandIcon className="h-3.5 w-3.5" />
      </span>

      <span className="absolute inset-x-0 bottom-0 line-clamp-1 bg-cis-charcoal/75 p-2 text-[0.65rem] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
        {photo.caption}
      </span>

      {moreCount > 0 && (
        <span className="absolute inset-0 flex items-center justify-center bg-cis-charcoal/40">
          <span className="rounded-md bg-cis-charcoal/80 px-3 py-1.5 text-xs font-medium text-white">
            +{moreCount} more
          </span>
        </span>
      )}
    </button>
  );
};

const GroupSkeleton = () => (
  <section aria-hidden="true">
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div className="space-y-2">
        <div className="h-3.5 w-32 animate-pulse rounded bg-line/15" />
        <div className="h-3 w-48 animate-pulse rounded bg-line/10" />
      </div>
      <div className="hidden space-y-2 sm:block">
        <div className="h-3 w-32 animate-pulse rounded bg-line/10" />
        <div className="h-3 w-40 animate-pulse rounded bg-line/10" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[0, 1, 2, 3].map((tile) => (
        <div
          key={tile}
          className="aspect-[4/3] animate-pulse rounded-lg bg-line/10"
        />
      ))}
    </div>
  </section>
);

const PhotoGalleryPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCategory = searchParams.get("category");
  const category: GalleryCategoryFilter =
    rawCategory && galleryCategories.includes(rawCategory as GalleryCategory)
      ? (rawCategory as GalleryCategory)
      : "All";
  const rawClient = searchParams.get("client") ?? "All";
  const client = clientOptions.includes(rawClient) ? rawClient : "All";
  const query = searchParams.get("q")?.trim() ?? "";

  const filterKey = `${category}|${client}|${query}`;

  const [queryInput, setQueryInput] = useState(query);
  const [snapshot, setSnapshot] = useState<GallerySnapshot | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const [activePhotoId, setActivePhotoId] = useState<number | null>(null);

  const requestRef = useRef(0);

  // First page: runs whenever the filters change. State is only written
  // from the async callback, so a stale response can never win.
  useEffect(() => {
    const requestId = ++requestRef.current;

    fetchPhotoGroups({ category, client, query, limit: GALLERY_PAGE_SIZE })
      .then((page) => {
        if (requestRef.current !== requestId) return;
        setSnapshot({ key: filterKey, ...page });
      })
      .catch(() => {
        if (requestRef.current !== requestId) return;
        setErrorKey(filterKey);
      });
  }, [category, client, query, filterKey, reloadKey]);

  // Debounce the search box before it touches the URL / triggers a fetch.
  useEffect(() => {
    const current = searchParams.get("q")?.trim() ?? "";
    const next = queryInput.trim();
    if (current === next) return;

    const timer = window.setTimeout(() => {
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);
          if (next) params.set("q", next);
          else params.delete("q");
          return params;
        },
        { replace: true },
      );
    }, 350);

    return () => window.clearTimeout(timer);
  }, [queryInput, searchParams, setSearchParams]);

  const current = snapshot?.key === filterKey ? snapshot : null;
  const hasError = errorKey === filterKey;
  const isInitialLoading = !hasError && current === null;
  const jobs = current?.jobs ?? EMPTY_JOBS;
  const nextCursor = current?.nextCursor ?? null;

  const loadMore = useCallback(async () => {
    if (!nextCursor || isLoadingMore) return;

    const requestId = requestRef.current;
    setIsLoadingMore(true);
    setLoadMoreFailed(false);

    try {
      const page = await fetchPhotoGroups({
        cursor: nextCursor,
        category,
        client,
        query,
        limit: GALLERY_PAGE_SIZE,
      });

      if (requestRef.current !== requestId) return;

      setSnapshot((previous) =>
        previous && previous.key === filterKey
          ? {
              ...previous,
              jobs: [...previous.jobs, ...page.jobs],
              nextCursor: page.nextCursor,
              totalJobs: page.totalJobs,
              totalUnits: page.totalUnits,
              totalPhotos: page.totalPhotos,
            }
          : previous,
      );
    } catch {
      if (requestRef.current === requestId) setLoadMoreFailed(true);
    } finally {
      setIsLoadingMore(false);
    }
  }, [category, client, filterKey, isLoadingMore, nextCursor, query]);

  const visiblePhotos = useMemo(
    () =>
      jobs.flatMap((job) => job.units.flatMap((unit) => unit.photos)),
    [jobs],
  );

  const activeGroup =
    activePhotoId === null
      ? null
      : (jobs
          .flatMap((job) => job.units)
          .find((unit) => unit.photos.some((photo) => photo.id === activePhotoId)) ??
        null);

  const activePhotos = activeGroup?.photos ?? EMPTY_PHOTOS;
  const activeIndex =
    activeGroup === null
      ? -1
      : activeGroup.photos.findIndex((photo) => photo.id === activePhotoId);
  const hasFilters =
    category !== "All" ||
    client !== "All" ||
    query !== "" ||
    queryInput.trim() !== "";

  const updateFilter = (key: string, value: string) => {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);
        if (value === "All" || value === "") params.delete(key);
        else params.set(key, value);
        return params;
      },
      { replace: true },
    );
  };

  const clearFilters = () => {
    setQueryInput("");
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);
        params.delete("category");
        params.delete("client");
        params.delete("q");
        return params;
      },
      { replace: true },
    );
  };

  const openPhoto = (photo: GalleryPhoto) => {
    setActivePhotoId(photo.id);
  };

  const totalPhotos = current?.totalPhotos ?? 0;
  const totalJobs = current?.totalJobs ?? 0;
  const totalUnits = current?.totalUnits ?? 0;
  const photoWord = totalPhotos === 1 ? "photo" : "photos";
  const jobWord = totalJobs === 1 ? "job" : "jobs";
  const unitWord = totalUnits === 1 ? "unit" : "units";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-ink-muted">
          Browse survey evidence by job and container.
        </p>
      </div>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(event) => updateFilter("category", event.target.value)}
            aria-label="Filter by category"
            className="h-9 rounded-lg border border-line/20 bg-page px-3 text-[0.8125rem] font-medium text-ink outline-none transition focus:border-focus focus:ring-2 focus:ring-focus/15"
          >
            <option value="All">All categories</option>
            {galleryCategories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            value={client}
            onChange={(event) => updateFilter("client", event.target.value)}
            aria-label="Filter by client"
            className="h-9 rounded-lg border border-line/20 bg-page px-3 text-[0.8125rem] font-medium text-ink outline-none transition focus:border-focus focus:ring-2 focus:ring-focus/15"
          >
            <option value="All">All clients</option>
            {clientOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full xl:w-72">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted/60" />
          <input
            type="search"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Search photos..."
            aria-label="Search photos"
            className="h-9 w-full rounded-lg border border-line/20 bg-page pl-9 pr-3 text-[0.8125rem] text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-focus focus:ring-2 focus:ring-focus/15"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-ink-muted">
          {isInitialLoading ? (
            "Loading gallery..."
          ) : (
            <>
              <span className="font-semibold text-ink">
                {visiblePhotos.length}
              </span>{" "}
              of {totalPhotos} {photoWord} ·{" "}
              <span className="font-semibold text-ink">{jobs.length}</span> of{" "}
              {totalJobs} {jobWord} · {totalUnits} {unitWord}
            </>
          )}
        </p>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-medium text-primary transition-colors hover:underline dark:text-lime-300"
          >
            Clear filters
          </button>
        )}
      </div>

      {isInitialLoading ? (
        <div className="space-y-8">
          {[0, 1, 2].map((skeleton) => (
            <GroupSkeleton key={skeleton} />
          ))}
        </div>
      ) : hasError ? (
        <div className="rounded-lg border border-line/15 bg-page px-6 py-14 text-center">
          <p className="text-sm font-semibold text-ink">
            Could not load the gallery
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Check the connection and try again.
          </p>
          <button
            type="button"
            onClick={() => {
              setErrorKey(null);
              setReloadKey((key) => key + 1);
            }}
            className="mt-4 h-9 rounded-lg bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Retry
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line/25 bg-page px-6 py-14 text-center">
          <p className="text-sm font-semibold text-ink">No photos found</p>
          <p className="mt-1 text-sm text-ink-muted">
            Try a different search or filter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <section
              key={job.id}
              className="overflow-hidden rounded-lg border border-line/15 bg-page"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line/10 px-5 py-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-ink">
                    {job.jobReference}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {job.client} · {job.location} ·{" "}
                    {formatGalleryDate(job.surveyDate)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {job.surveyor}
                  </p>
                </div>

                <div className="text-left text-xs text-ink-muted sm:text-right">
                  <p>
                    {job.units.length}{" "}
                    {job.units.length === 1 ? "unit" : "units"} ·{" "}
                    {job.photoCount}{" "}
                    {job.photoCount === 1 ? "photo" : "photos"}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      downloadSurveyPhotos(
                        job.units.flatMap((unit) => unit.photos),
                      )
                    }
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:underline dark:text-lime-300"
                  >
                    <DownloadIcon className="h-3 w-3" />
                    Download job photos
                  </button>
                </div>
              </div>

              <div className="divide-y divide-line/10">
                {job.units.map((unit) => {
                  const previewPhotos = unit.photos.slice(0, 4);
                  const hiddenCount = unit.photos.length - previewPhotos.length;

                  return (
                    <div key={unit.id} className="p-4">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink">
                            {unit.container}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {unit.photos.length}{" "}
                            {unit.photos.length === 1 ? "photo" : "photos"} ·{" "}
                            {unit.surveyor}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => downloadSurveyPhotos(unit.photos)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:underline dark:text-lime-300"
                        >
                          <DownloadIcon className="h-3 w-3" />
                          Download unit
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {previewPhotos.map((photo, index) => (
                          <PhotoCard
                            key={photo.id}
                            photo={photo}
                            moreCount={
                              hiddenCount > 0 &&
                              index === previewPhotos.length - 1
                                ? hiddenCount
                                : 0
                            }
                            onOpen={() => openPhoto(photo)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {!isInitialLoading && !hasError && jobs.length > 0 && (
        <div className="flex flex-col items-center gap-2 pt-2">
          {nextCursor ? (
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={isLoadingMore}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-line/20 bg-page px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:border-line/40 hover:bg-surface disabled:cursor-wait disabled:opacity-70"
            >
              {isLoadingMore ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-line/50 border-t-ink-muted"
                />
              ) : (
                <ChevronDownIcon className="h-4 w-4" />
              )}
              {isLoadingMore ? "Loading jobs..." : "Load more jobs"}
            </button>
          ) : (
            <p className="text-xs text-ink-muted">
              All {totalJobs} {jobWord} loaded
            </p>
          )}

          {loadMoreFailed && (
            <p className="text-xs text-warn">
              Could not load more jobs. Try again.
            </p>
          )}

          <p className="text-[0.65rem] text-ink-muted/70">
            {nextCursor
              ? `Newest surveys first · ${GALLERY_PAGE_SIZE} jobs per page`
              : "Newest surveys first"}
          </p>
        </div>
      )}

      <p className="pt-2 text-center text-[0.65rem] text-ink-muted/70">
        Demo photos from Wikimedia Commons ·{" "}
        <a
          href="/gallery/CREDITS.md"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 transition-colors hover:text-ink"
        >
          Credits
        </a>
      </p>

      {activeIndex >= 0 && (
        <PhotoLightbox
          photos={activePhotos}
          activeIndex={activeIndex}
          onNavigate={(index) =>
            setActivePhotoId(activePhotos[index]?.id ?? null)
          }
          onClose={() => setActivePhotoId(null)}
        />
      )}
    </div>
  );
};

export default PhotoGalleryPage;
