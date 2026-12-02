import { useCallback, useEffect, useRef, useState } from "react";
import "./DesktopScrollbar.css";

function DesktopScrollbar({ containerRef }) {
  const trackRef = useRef(null);

  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartScrollLeft = useRef(0);

  const [scrollbar, setScrollbar] = useState({
    width: 0,
    left: 0,
    visible: false,
  });

  // Update posisi dan ukuran thumb
  const updateScrollbar = useCallback(() => {
    const container = containerRef.current;
    const track = trackRef.current;

    if (!container || !track) return;

    const { clientWidth, scrollWidth, scrollLeft } = container;
    const trackWidth = track.clientWidth;

    if (scrollWidth <= clientWidth || trackWidth === 0) {
      setScrollbar({
        width: 0,
        left: 0,
        visible: false,
      });
      return;
    }

    const thumbWidth = Math.min(
      trackWidth,
      Math.max(24, (clientWidth / scrollWidth) * trackWidth),
    );

    const maxScroll = scrollWidth - clientWidth;
    const maxThumbPosition = trackWidth - thumbWidth;

    setScrollbar({
      width: thumbWidth,
      left: (scrollLeft / maxScroll) * maxThumbPosition,
      visible: true,
    });
  }, [containerRef]);

  // Pantau perubahan ukuran dan posisi scroll
  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;

    if (!container || !track) return;

    updateScrollbar();

    container.addEventListener("scroll", updateScrollbar);

    const observer = new ResizeObserver(updateScrollbar);
    observer.observe(container);
    observer.observe(track);

    return () => {
      container.removeEventListener("scroll", updateScrollbar);
      observer.disconnect();
    };
  }, [containerRef, updateScrollbar]);

  // Mulai drag thumb
  const handlePointerDown = (event) => {
    const container = containerRef.current;

    if (!container) return;

    event.preventDefault();

    isDragging.current = true;
    dragStartX.current = event.clientX;
    dragStartScrollLeft.current = container.scrollLeft;

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  // Gerakkan thumb
  const handlePointerMove = (event) => {
    if (!isDragging.current) return;

    const container = containerRef.current;
    const track = trackRef.current;

    if (!container || !track) return;

    const maxThumbPosition = track.clientWidth - scrollbar.width;

    if (maxThumbPosition <= 0) return;

    const deltaX = event.clientX - dragStartX.current;

    const scrollRatio =
      (container.scrollWidth - container.clientWidth) / maxThumbPosition;

    container.scrollLeft = dragStartScrollLeft.current + deltaX * scrollRatio;
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  // Klik track untuk berpindah posisi
  const handleTrackClick = (event) => {
    if (event.target !== event.currentTarget) return;

    const container = containerRef.current;
    const track = trackRef.current;

    if (!container || !track) return;

    const rect = track.getBoundingClientRect();
    const position = (event.clientX - rect.left) / rect.width;

    container.scrollLeft =
      position * (container.scrollWidth - container.clientWidth);
  };

  return (
    <div className="desktop-container">
      <div
        className="desktop-scrollbar"
        ref={trackRef}
        onPointerDown={handleTrackClick}
      >
        {scrollbar.visible && (
          <div
            className="desktop-scrollbar-thumb"
            style={{
              width: `${scrollbar.width}px`,
              transform: `translateX(${scrollbar.left}px)`,
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        )}
      </div>
    </div>
  );
}

export default DesktopScrollbar;
