export default function FilmRail() {
  return <div className="film-rail" aria-hidden="true">{Array.from({ length: 48 }, (_, index) => <span key={index} />)}</div>;
}
