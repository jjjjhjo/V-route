import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchPlacePhoto,
  getCachedPlacePhoto,
  normalizeHttpsUrl,
  resolvePlaceStaticPhotoUrl,
  toProxyUrl,
  type PlacePhotoInfo,
  type PlacePhotoRequestInput,
} from '../utils/placePhoto';

export interface UsePlacePhotoState {
  wikiPhoto: PlacePhotoInfo | null;
  photoResolved: boolean;
  imgLoaded: boolean;
  imgError: boolean;
  resolvedImageUrl: string;
  hasAttemptedPhoto: boolean;
  handleImageLoad: () => void;
  handleImageError: () => void;
  setImgLoaded: (loaded: boolean) => void;
  setImgError: (errored: boolean) => void;
}

export function usePlacePhoto(place: PlacePhotoRequestInput | null): UsePlacePhotoState {
  const [wikiPhoto, setWikiPhoto] = useState<PlacePhotoInfo | null>(null);
  const [photoResolved, setPhotoResolved] = useState(false);
  const [imgLoaded, setImgLoadedState] = useState(false);
  const [imgError, setImgErrorState] = useState(false);
  const [retryStep, setRetryStep] = useState(0);

  useEffect(() => {
    setRetryStep(0);

    if (!place) {
      setWikiPhoto(null);
      setPhotoResolved(false);
      setImgLoadedState(false);
      setImgErrorState(false);
      return undefined;
    }

    setImgErrorState(false);
    setImgLoadedState(false);

    const staticUrl = resolvePlaceStaticPhotoUrl(place);
    if (staticUrl) {
      const isLocal = staticUrl.startsWith('/');
      const staticInfo: PlacePhotoInfo = {
        imageUrl: toProxyUrl(staticUrl),
        rawImageUrl: normalizeHttpsUrl(staticUrl),
        fullUrl: toProxyUrl(staticUrl),
        rawFullUrl: normalizeHttpsUrl(staticUrl),
        sourceType: isLocal ? 'local' : 'wikimedia',
        attributionText: isLocal ? '' : 'Wikimedia Commons',
        sourceUrl: '',
      };
      setWikiPhoto(staticInfo);
      setPhotoResolved(true);
      return undefined;
    }

    const cached = getCachedPlacePhoto(place.id);
    if (cached.hit) {
      setWikiPhoto(cached.data);
      setPhotoResolved(true);
      return undefined;
    }

    setWikiPhoto(null);
    setPhotoResolved(false);
    let cancelled = false;

    void fetchPlacePhoto(place)
      .then((result) => {
        if (!cancelled) {
          setWikiPhoto(result);
          setPhotoResolved(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWikiPhoto(null);
          setPhotoResolved(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [place]);

  const fallbackPhoto = place ? resolvePlaceStaticPhotoUrl(place) : '';
  const candidates: string[] = [];
  if (wikiPhoto) {
    if (wikiPhoto.imageUrl) candidates.push(wikiPhoto.imageUrl);
    if (wikiPhoto.rawImageUrl && wikiPhoto.rawImageUrl !== wikiPhoto.imageUrl) {
      candidates.push(wikiPhoto.rawImageUrl);
    }
    if (wikiPhoto.fullUrl && !candidates.includes(wikiPhoto.fullUrl)) {
      candidates.push(wikiPhoto.fullUrl);
    }
    if (wikiPhoto.rawFullUrl && !candidates.includes(wikiPhoto.rawFullUrl)) {
      candidates.push(wikiPhoto.rawFullUrl);
    }
  } else if (photoResolved && fallbackPhoto) {
    candidates.push(toProxyUrl(fallbackPhoto));
    candidates.push(normalizeHttpsUrl(fallbackPhoto));
  }

  const resolvedImageUrl = candidates[retryStep] || '';
  const hasAttemptedPhoto = Boolean(resolvedImageUrl) && !imgError;

  const handleImageLoad = useCallback(() => {
    setImgLoadedState(true);
    setImgErrorState(false);
  }, []);

  const handleImageError = useCallback(() => {
    if (retryStep < candidates.length - 1) {
      setRetryStep((prev) => prev + 1);
      setImgLoadedState(false);
    } else {
      setImgErrorState(true);
      setImgLoadedState(false);
    }
  }, [retryStep, candidates.length]);

  const setImgLoaded = useCallback((loaded: boolean) => {
    setImgLoadedState(loaded);
  }, []);

  const setImgError = useCallback((errored: boolean) => {
    if (errored) {
      handleImageError();
    } else {
      setImgErrorState(false);
    }
  }, [handleImageError]);

  return {
    wikiPhoto,
    photoResolved,
    imgLoaded,
    imgError,
    resolvedImageUrl,
    hasAttemptedPhoto,
    handleImageLoad,
    handleImageError,
    setImgLoaded,
    setImgError,
  };
}
