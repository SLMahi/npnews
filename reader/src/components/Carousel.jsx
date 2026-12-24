import { Children, useRef } from 'react';

// Horizontal, swipeable carousel with prev/next buttons. perView controls desktop columns.
export default function Carousel({ children, perView = 4 }) {
  const ref = useRef(null);
  const go = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.9, behavior: 'smooth' });
  return (
    <div className="carousel">
      <div className="carousel-track" ref={ref} style={{ '--per': perView }}>
        {Children.toArray(children).map((child, i) => (
          <div className="carousel-item" key={i}>{child}</div>
        ))}
      </div>
      <div className="carousel-nav">
        <button aria-label="Previous" onClick={() => go(-1)}>‹</button>
        <button aria-label="Next" onClick={() => go(1)}>›</button>
      </div>
    </div>
  );
}
