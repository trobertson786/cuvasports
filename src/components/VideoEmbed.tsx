/**
 * A YouTube embed in a 16:9 frame. Uses the no-cookie domain so nothing is
 * set in the reader's browser until they press play.
 */
export default function VideoEmbed({
  id,
  title,
  lazy = false,
}: {
  id: string;
  title: string;
  lazy?: boolean;
}) {
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden bg-cuva-ink">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`}
        title={title}
        loading={lazy ? "lazy" : "eager"}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
