import { getNode } from "../system/fs";
import { prefersReducedMotion } from "../ui/open";

export function Document({ id }: { id: string }) {
  const node = getNode(id);
  if (node.type !== "document") return null;
  const { kicker, facts, paragraphs, inOs, images, video, link } = node.doc;

  return (
    <article className="doc">
      <p className="doc__kicker">{kicker}</p>
      <h1 className="doc__title">{node.name}</h1>
      <p className="doc__jp" lang="ja">
        {node.jp}
      </p>
      {facts && (
        <dl className="doc__facts">
          {facts.map(([label, value]) => (
            <div key={label} className="doc__fact">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {paragraphs.map((p) => (
        <p key={p} className="doc__p">
          {p}
        </p>
      ))}
      {link && (
        <p className="doc__link">
          <a className="mac-button" href={link.href} target="_blank" rel="noreferrer">
            {link.label}
          </a>
        </p>
      )}
      {video && (
        <figure className="doc__plate">
          <video
            src={video.src}
            poster={video.poster}
            aria-label={video.label}
            muted
            loop
            playsInline
            controls
            autoPlay={!prefersReducedMotion()}
          />
          <figcaption>{video.label}</figcaption>
        </figure>
      )}
      {images?.map((img, i) => (
        <figure key={img.src} className="doc__plate">
          <img src={img.src} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
          <figcaption>
            <span className="doc__plate-no">Pl. {String(i + 1).padStart(2, "0")}</span>
            {img.caption}
          </figcaption>
        </figure>
      ))}
      {inOs && (
        <aside className="doc__in-os">
          <p className="doc__in-os-label">In kavanaghOS</p>
          <p>{inOs}</p>
        </aside>
      )}
    </article>
  );
}
