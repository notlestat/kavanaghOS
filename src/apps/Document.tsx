import { getNode } from "../system/fs";

export function Document({ id }: { id: string }) {
  const node = getNode(id);
  if (node.type !== "document") return null;
  const { kicker, facts, paragraphs, inOs } = node.doc;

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
      {inOs && (
        <aside className="doc__in-os">
          <p className="doc__in-os-label">In kavanaghOS</p>
          <p>{inOs}</p>
        </aside>
      )}
    </article>
  );
}
