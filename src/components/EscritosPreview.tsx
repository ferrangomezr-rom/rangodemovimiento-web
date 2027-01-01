import { SITE } from "@/lib/site";
import type { SubstackPost } from "@/lib/substack";

function previewImage(src: string) {
  if (src.includes("substackcdn.com/image/fetch/")) return src;
  return `https://substackcdn.com/image/fetch/w_720,c_limit,f_auto,q_auto:good/${src}`;
}

export function EscritosPreview({ posts }: { posts: SubstackPost[] }) {
  return (
    <section className="shell section escritos" id="escritos" aria-labelledby="escritos-title">
      <h2 id="escritos-title">Newsletter</h2>
      <p className="section-lead">
        Ensayos, proceso y cuaderno de campo sobre movimiento, atención y preparación.
      </p>
      {posts.length ? (
        <div className="escrito-list">
          {posts.map((post) => (
            <a className="escrito-card" key={post.link} href={post.link} target="_blank" rel="noreferrer">
              {post.image ? <img src={previewImage(post.image)} alt="" loading="lazy" decoding="async" width={720} height={405} /> : null}
              <strong>{post.title}</strong>
              {post.excerpt ? <span>{post.excerpt}</span> : null}
            </a>
          ))}
        </div>
      ) : (
        <p className="section-lead">La newsletter se puede leer en el enlace de abajo.</p>
      )}
      <p className="escritos-more">
        <a className="text-link" href={SITE.substack} target="_blank" rel="noreferrer">
          Leer la newsletter
        </a>
      </p>
    </section>
  );
}
