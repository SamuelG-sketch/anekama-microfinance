export function PageHero({ title, text, image }: { title: string; text: string; image: string }) {
  return (
    <section className="page-hero" style={{ backgroundImage: `url('${image}')` }}>
      <div className="container">
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}
