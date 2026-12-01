import type { ReactNode } from "react";
export function ContentPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <article className="content-page">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p className="intro">{intro}</p>
      {children}
    </article>
  );
}
export function ContentSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="content-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
