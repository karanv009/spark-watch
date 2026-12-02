import Link from 'next/link';
import { ArrowLeft, ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Contact & support | Spark Watch',
  description: 'Find where to report a campus utility issue or share feedback about Spark Watch.',
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#101D18] px-5 py-10 text-white md:px-12">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-spark-mint hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> Back to campus
        </Link>

        <section className="mb-9 mt-12">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Contact &amp; support</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-white/75">
            Report electricity or water problems at MNNIT Allahabad, or share feedback about the Spark Watch website.
          </p>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-emerald-100/20 bg-spark-forest p-6">
            <ShieldCheck className="mb-4 text-spark-mint" aria-hidden="true" />
            <h2 className="text-xl font-semibold">Campus utility issues</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Residents can sign in and open Issue reports to report a leak, an electricity problem, or a concern about their readings.
            </p>
            <Link href="/dashboard" className="mt-5 inline-flex items-center gap-2 rounded-full bg-spark-mint px-4 py-2 text-sm font-semibold text-spark-forest hover:bg-white">
              Open dashboard <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
          <section className="rounded-2xl border border-emerald-100/20 bg-spark-forest p-6">
            <MessageCircle className="mb-4 text-spark-mint" aria-hidden="true" />
            <h2 className="text-xl font-semibold">Website feedback</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Use the public GitHub issue tracker for website bugs and feature suggestions. Keep personal details and meter readings in the campus dashboard.
            </p>
            <a href="https://github.com/karanv009/spark-watch/issues" className="mt-5 inline-flex items-center gap-2 rounded-full border border-spark-mint/40 px-4 py-2 text-sm font-semibold text-spark-mint hover:bg-spark-dark">
              View GitHub issues <ArrowRight size={16} aria-hidden="true" />
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}
