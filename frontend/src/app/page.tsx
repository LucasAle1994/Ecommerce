import styles from "./page.module.css";

const collections = [
  { name: "Prendas superiores", note: "Camisas, blusas y más", count: "01" },
  { name: "Prendas inferiores", note: "Pantalones, faldas y más", count: "02" },
  { name: "Nuevos ingresos", note: "Lo último de la colección", count: "03" }
];

export default function HomePage() {
  return (
    <main className={styles.page}>
      <div className={styles.announcement}>ENVÍOS A TODO EL PAÍS · CONSULTÁ POR WHATSAPP</div>
      <header className={styles.header}>
        <a className={styles.wordmark} href="#" aria-label="Atelier inicio">atelier<span>.</span></a>
        <nav className={styles.nav} aria-label="Navegación principal">
          <a href="#coleccion">Colección</a>
          <a href="#nosotros">Nuestra mirada</a>
          <a href="#contacto">Contacto</a>
        </nav>
        <button className={styles.bag} type="button" aria-label="Carrito de compras">Bolsa <span>0</span></button>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>UNA FORMA MÁS SIMPLE DE VESTIR</p>
          <h1>Elegí prendas<br />que <em>hablen</em> de vos.</h1>
          <p className={styles.intro}>Una selección de básicos y piezas especiales para acompañar tu propio estilo.</p>
          <a className={styles.primaryLink} href="#coleccion">Descubrir colección <span>↗</span></a>
        </div>
        <div className={styles.heroArt} role="img" aria-label="Composición editorial en tonos naturales">
          <div className={styles.sun}></div>
          <div className={styles.shapeOne}></div>
          <div className={styles.shapeTwo}></div>
          <span className={styles.artCaption}>TEXTURAS · FORMAS · CALMA</span>
        </div>
        <span className={styles.heroIndex}>COLECCIÓN  /  2026</span>
      </section>

      <section className={styles.collection} id="coleccion">
        <div className={styles.sectionHeading}>
          <div><p className={styles.eyebrow}>EXPLORÁ A TU MANERA</p><h2>La colección<span>.</span></h2></div>
          <p>Menos, pero mejor elegido.</p>
        </div>
        <div className={styles.collectionList}>
          {collections.map((item) => (
            <a className={styles.collectionItem} href="#contacto" key={item.count}>
              <span className={styles.itemNumber}>{item.count}</span>
              <span className={styles.itemText}><strong>{item.name}</strong><small>{item.note}</small></span>
              <span className={styles.itemArrow}>↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className={styles.note} id="nosotros">
        <span>“</span>
        <p>Vestir bien también puede sentirse <em>simple.</em></p>
        <small>UNA MIRADA COTIDIANA SOBRE LA INDUMENTARIA</small>
      </section>

      <footer className={styles.footer} id="contacto">
        <a className={styles.wordmark} href="#">atelier<span>.</span></a>
        <p>Prendas para todos los días, elegidas con intención.</p>
        <small>© 2026 Atelier. Todos los derechos reservados.</small>
      </footer>
    </main>
  );
}
