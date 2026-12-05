import './gallery.css';

export const metadata = { title: 'Gallery | Spark-Watch' };

const columns = [
  [['about-and-authority-campus', 'Hostel B at dusk'], ['about', 'About Spark-Watch'], ['savings-popup', 'Water savings goal']],
  [['electricity-popup', 'Electricity usage'], ['facility-manager-dashboard', 'Facility manager dashboard'], ['footer', 'Campus footer']],
  [['resident-dashboard', 'Resident dashboard'], ['resident-campus', 'Hostel B from above'], ['hostel-meter-popup', 'Hostel B meters'], ['login', 'Kayak on coastal waters']],
  [['contact-artwork', 'Contact and support'], ['authority-dashboard', 'Authority dashboard'], ['water-alert-popup', 'Water usage alert']],
];

export default function Gallery() {
  return (
    <main className="campus-gallery">
      <header><a href="/#home">← Back to campus</a><h1>Gallery</h1></header>
      <input id="pause-gallery" type="checkbox" />
      <label htmlFor="pause-gallery">Pause motion</label>
      <section className="gallery-window" aria-label="Campus photographs and interface designs">
        <div className="gallery-wall">
          {columns.map((column, index) => (
            <div className="gallery-track" key={index}>
              {[false, true].map(copy => (
                <div className="gallery-group" key={String(copy)} aria-hidden={copy || undefined}>
                  {column.map(([file, title]) => (
                    <a key={file} href={'/gallery/' + file + '.webp'} tabIndex={copy ? -1 : 0}>
                      <img src={'/gallery/' + file + '.webp'} alt={title} />
                      <span>{title}</span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
