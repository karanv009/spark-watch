
import Link from 'next/link';
import {
  Leaf,
  Target,
  Eye,
  Zap,
  Droplets,
  Recycle,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Energy Monitoring',
    description: 'Track campus energy consumption and identify opportunities to reduce electricity usage.',
  },
  {
    icon: Droplets,
    title: 'Water Management',
    description: 'Monitor water consumption and encourage responsible use of campus resources.',
  },
  {
    icon: Recycle,
    title: 'Waste Management',
    description: 'Promote recycling and sustainable waste management practices across campus.',
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#101D18] text-white px-5 py-10 md:px-12">

      <div className="max-w-6xl mx-auto">

        <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-spark-mint mb-12 text-sm">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        {/* Hero */}
        <section className="text-center py-16">
          <p className="text-spark-mint uppercase tracking-[0.3em] text-xs mb-4">
            About Spark-Watch
          </p>

          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Building a <span className="text-spark-mint">Greener</span> Campus
          </h1>

          <p className="max-w-2xl mx-auto text-white/60 leading-7">
            Spark-Watch is a smart campus monitoring concept designed
            to make resource management more efficient, sustainable
            and data-driven.
          </p>
        </section>

        {/* Mission and Vision */}
        <section className="grid md:grid-cols-2 gap-6 mb-20">

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8">
            <div className="w-12 h-12 rounded-xl bg-emerald-300/10 flex items-center justify-center mb-5">
              <Target className="text-spark-mint" />
            </div>
            <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
            <p className="text-white/55 leading-7">
              To help campuses monitor their resources, understand
              consumption patterns and make more sustainable decisions.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8">
            <div className="w-12 h-12 rounded-xl bg-amber-300/10 flex items-center justify-center mb-5">
              <Eye className="text-amber-300" />
            </div>
            <h2 className="text-2xl font-semibold mb-4">Our Vision</h2>
            <p className="text-white/55 leading-7">
              A future where every campus uses technology and data
              to reduce waste and build a greener environment.
            </p>
          </div>

        </section>

        {/* Features */}
        <section className="mb-20">
          <div className="text-center mb-10">
            <p className="text-spark-mint uppercase tracking-widest text-xs mb-3">
              What We Do
            </p>
            <h2 className="text-3xl font-bold">Smart Campus Solutions</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div key={feature.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-7 hover:bg-white/[0.08] transition">
                  <Icon className="w-8 h-8 text-spark-mint mb-5" />
                  <h3 className="text-lg font-semibold mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-white/50 leading-6">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-3xl border border-spark-mint/20 bg-gradient-to-br from-spark-dark to-spark-forest p-10 md:p-14 text-center">
          <Leaf className="w-10 h-10 text-spark-mint mx-auto mb-5" />
          <h2 className="text-3xl font-bold mb-4">
            Let's Make Every Resource Count
          </h2>
          <p className="text-white/60 mb-7">
            Explore our monitoring dashboard and discover a smarter
            approach to campus sustainability.
          </p>
          <Link href="/analytics"
            className="inline-flex items-center gap-2 rounded-full bg-spark-mint text-spark-forest px-6 py-3 font-semibold hover:scale-105 transition">
            Explore Analytics <ArrowRight size={17} />
          </Link>
        </section>

      </div>
    </main>
  );
}
