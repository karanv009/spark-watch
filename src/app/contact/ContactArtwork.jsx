'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, UserRound } from 'lucide-react';
import { signOut } from '@/services/session';

const repository = 'https://github.com/karanv009/spark-watch';
const links = [
  ['Spark-Watch', '/', 76, 23, 230, 56],
  ['Home', '/', 477, 29, 117, 44],
  ['Analytics', '/analytics', 613, 29, 128, 44],
  ['Buildings', '/#facilities', 770, 29, 132, 44],
  ['Alerts', '/#alerts', 934, 29, 108, 44],
  ['Reports', '/dashboard', 1067, 29, 124, 44],
  ['Back to campus', '/', 82, 122, 173, 38],
  ['Open dashboard', '/dashboard', 258, 479, 186, 42],
  ['View GitHub Issues', repository + '/issues', 1036, 489, 218, 39],
  ['Spark-Watch', '/', 53, 883, 168, 45],
  ['Spark-Watch on GitHub', repository, 1484, 882, 45, 46],
];

function position(x, y, width, height) {
  return { left: x / 1671 * 100 + '%', top: y / 941 * 100 + '%', width: width / 1671 * 100 + '%', height: height / 941 * 100 + '%' };
}

const hotspot = 'absolute rounded-full hover:bg-emerald-200/15 hover:shadow-[0_0_22px_#6ee7b755] focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 motion-safe:transition motion-safe:duration-200 motion-safe:hover:-translate-y-0.5';
const mobileField = 'min-w-0 w-full rounded-xl border border-emerald-200/30 bg-[#102b2c] px-4 py-3 text-white placeholder:text-slate-300 focus-visible:outline focus-visible:outline-emerald-200';

export function ContactForm({ artwork = false }) {
  const [review, setReview] = useState('');

  function prepareFeedback(event) {
    event.preventDefault();
    const message = new FormData(event.currentTarget).get('message').trim();
    if (message) setReview(message);
  }

  const field = artwork
    ? 'absolute min-w-0 resize-none rounded-[1cqw] border border-emerald-100/25 bg-[#102b2c] pl-[3.55cqw] pr-[1cqw] font-sans text-[.92cqw] text-white placeholder:text-slate-200 hover:border-emerald-300 focus:outline focus:outline-2 focus:outline-emerald-200'
    : mobileField;

  return (
    <form onSubmit={prepareFeedback} className={artwork ? '' : 'mt-4 grid gap-3 sm:grid-cols-2'}>
      <input aria-label="Name" autoComplete="name" placeholder="Name" className={field}
        style={artwork ? position(601, 661, 483, 48) : undefined} />
      <input aria-label="Email" autoComplete="email" type="email" placeholder="Email" className={field}
        style={artwork ? position(1106, 661, 468, 48) : undefined} />
      <textarea aria-label="Your message" name="message" required maxLength={1200} placeholder="Your Message..."
        className={field + (artwork ? ' py-[.85cqw]' : ' sm:col-span-2')} rows={3}
        style={artwork ? position(601, 720, 973, 58) : undefined} />
      <button type="submit" style={artwork ? position(1384, 790, 190, 41) : undefined}
        className={artwork ? hotspot : 'inline-flex items-center justify-center gap-2 rounded-full bg-emerald-300 px-4 py-2 font-bold text-emerald-950 hover:bg-emerald-200 sm:col-span-2 sm:justify-self-end'}>
        <span className={artwork ? 'sr-only' : ''}>Send Message</span>
        {!artwork && <ArrowRight aria-hidden="true" size={16} />}
      </button>
      {review && (
        <div role="status" className={(artwork ? 'absolute z-10 left-[36%] right-[5.8%] top-[66%] ' : 'sm:col-span-2 ') + 'rounded-xl border border-emerald-200/60 bg-[#0d2826] p-4 text-sm text-white shadow-xl'}>
          <p>Review your message before posting a public GitHub issue. The draft includes the message only. Keep personal information out of it.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a className="rounded-full bg-emerald-200 px-4 py-2 font-bold text-emerald-950 hover:bg-white"
              href={repository + '/issues/new?' + new URLSearchParams({ title: 'Website feedback', body: review })}>Continue to GitHub</a>
            <button type="button" className="rounded-full border border-emerald-200/50 px-4 py-2 hover:bg-white/10" onClick={() => setReview('')}>Back to message</button>
          </div>
        </div>
      )}
    </form>
  );
}

export default function ContactArtwork({ signedIn }) {
  const [error, setError] = useState('');

  async function exitSession() {
    try {
      await signOut();
      window.location.assign('/login');
    } catch {
      setError('Sign-out failed. Try again.');
    }
  }

  const account = hotspot + ' flex items-center justify-center gap-[.6cqw] bg-[#235049] text-[.9cqw] font-semibold text-white';
  return (
    <main className="relative hidden w-full lg:block" style={{ aspectRatio: '1671 / 941', containerType: 'inline-size' }}>
      {/* The supplied illustration is decorative. Links and form controls use real HTML. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[url('/spark-watch-contact.webp')] bg-[length:100%_100%]" />
      <div className="sr-only">
        <h1>Contact &amp; Support</h1>
        <p>Report electricity or water problems at MNNIT Allahabad, or share feedback about the Spark-Watch website.</p>
        <h2>Campus utility issues</h2>
        <h2>Website feedback</h2>
        <h2>Get in Touch</h2>
      </div>
      {[[82, 358, 745, 185], [857, 358, 742, 185], [577, 569, 1022, 281]].map(([x, y, w, h]) => (
        <div key={x} aria-hidden="true" style={position(x,y,w,h)}
          className="absolute rounded-[1.5cqw] hover:shadow-[0_0_32px_#6ee7b740,inset_0_0_24px_#6ee7b729] motion-safe:transition-shadow motion-safe:duration-300" />
      ))}
      {links.map(([label, href, x, y, w, h]) => (
        <Link key={label + y} href={href} className={hotspot} style={position(x,y,w,h)}><span className="sr-only">{label}</span></Link>
      ))}
      {signedIn ? (
        <button type="button" className={hotspot} style={position(1468,29,130,43)} onClick={exitSession}><span className="sr-only">Sign out</span></button>
      ) : (
        <Link href="/login" className={account} style={position(1468,29,130,43)}><UserRound aria-hidden="true" className="h-[1.15cqw] w-[1.15cqw]" /> Sign in</Link>
      )}
      {error && <p role="alert" className="absolute right-[4%] top-[9%] rounded bg-[#102b2c] px-3 py-2 text-red-100">{error}</p>}
      <ContactForm artwork />
    </main>
  );
}
