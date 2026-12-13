import { useRef } from 'react';
import { Link } from 'react-router-dom';
import type { BlogPost } from '@/lib/content';

interface BlogListItemProps {
  post: BlogPost;
  to: string;
  heading?: 'h2' | 'h3';
}

const BlogListItem = ({ post, to, heading: Heading = 'h2' }: BlogListItemProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const syncVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.getClientRects().length) {
      void video.play().catch(() => {
        // Playback may be interrupted when the pointer leaves while the video loads.
      });
    } else {
      video.pause();
    }
  };
  const onPreviewChange = post.previewVideo ? syncVideo : undefined;

  return (
    <Link
      to={to}
      className="blog-item blog-item-bordered group"
      onMouseEnter={onPreviewChange}
      onMouseLeave={onPreviewChange}
      onFocus={onPreviewChange}
      onBlur={onPreviewChange}
    >
      <Heading className="blog-item-title">
        {post.title}
        {(post.previewImage || post.previewVideo) && (
          <span className="relative" aria-hidden="true">
            {post.previewImage ? (
              <img
                className="blog-item-preview"
                src={post.previewImage}
                alt=""
                width={160}
                height={160}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <video
                ref={videoRef}
                className="blog-item-preview"
                src={post.previewVideo}
                width={160}
                height={160}
                preload="none"
                muted
                loop
                playsInline
              />
            )}
          </span>
        )}
      </Heading>
      <span className="blog-item-date">{post.date}</span>
    </Link>
  );
};

export default BlogListItem;
