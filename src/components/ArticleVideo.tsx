import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import { articleVideoDimensions } from '../lib/articleVideoDimensions';

export default function ArticleVideo({
  src, autoPlay, preload, width, height, style, ...props
}: ComponentPropsWithoutRef<'video'>) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [assetWidth, assetHeight] = (src && articleVideoDimensions[src]) || [];

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      video.setAttribute('preload', preload ?? 'metadata');
      video.src = src;
    };

    const play = () => {
      load();
      void video.play().catch(() => {
        // The browser may block autoplay or the video may have just left view.
      });
    };

    const cleanup = () => {
      if (!loaded) return;
      video.pause();
      video.removeAttribute('src');
      video.load();
    };

    if (typeof IntersectionObserver === 'undefined') {
      if (autoPlay) play();
      else load();
      return cleanup;
    }

    const preloadObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      load();
      preloadObserver.disconnect();
    }, { rootMargin: '240px 0px' });
    preloadObserver.observe(video);

    const playbackObserver = autoPlay ? new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) play();
      else if (loaded) video.pause();
    }) : null;
    playbackObserver?.observe(video);

    return () => {
      preloadObserver.disconnect();
      playbackObserver?.disconnect();
      cleanup();
    };
  }, [src, autoPlay, preload]);

  return (
    <video
      {...props}
      ref={videoRef}
      preload="none"
      width={width ?? assetWidth}
      height={height ?? assetHeight}
      style={{ aspectRatio: assetWidth && assetHeight ? `${assetWidth} / ${assetHeight}` : undefined, ...style }}
    />
  );
}
