
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Mail,
  MapPin,
  Send,
  CheckCircle,
  MessageCircle,
} from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-[#101D18] text-white px-5 py-10 md:px-12">

      <div className="max-w-6xl mx-auto">

        <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-spark-mint mb-12 text-sm">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        {/* Heading */}
        <section className="mb-12">
          <p className="text-spark-mint uppercase tracking-[0.3em] text-xs mb-4">
            Get in Touch
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Contact <span className="text-spark-mint">Our Team</span>
          </h1>

          <p className="text-white/50 max-w-xl leading-7">
            Have questions, ideas or suggestions about Spark-Watch?
            We'd love to hear from you.
          </p>
        </section>

        <div className="grid lg:grid-cols-5 gap-8">

          {/* Contact details */}
          <div className="lg:col-span-2 space-y-5">

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-7">
              <Mail className="text-spark-mint w-7 h-7 mb-5" />
              <h3 className="font-semibold mb-2">Email</h3>
              <p className="text-sm text-white/50">
                Get in touch with the Spark-Watch team.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-7">
              <MessageCircle className="text-spark-mint w-7 h-7 mb-5" />
              <h3 className="font-semibold mb-2">Feedback</h3>
              <p className="text-sm text-white/50">
                Share suggestions to help improve our project.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-7">
              <MapPin className="text-spark-mint w-7 h-7 mb-5" />
              <h3 className="font-semibold mb-2">Project</h3>
              <p className="text-sm text-white/50">
                Spark-Watch · Smart Campus Monitoring
              </p>
            </div>

          </div>

          {/* Contact form */}
          <div className="lg:col-span-3 rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-9">

            <h2 className="text-2xl font-semibold mb-2">
              Send us a message
            </h2>

            <p className="text-sm text-white/40 mb-8">
              Fill in the form below.
            </p>

            {submitted ? (
              <div className="py-12 text-center">
                <CheckCircle className="w-14 h-14 text-spark-mint mx-auto mb-5" />
                <h3 className="text-xl font-semibold mb-2">
                  Thank you, {form.name}!
                </h3>
                <p className="text-white/50">
                  Your message has been recorded in this demo.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', email: '', message: '' });
                  }}
                  className="mt-6 text-spark-mint text-sm hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (

              <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                  <label className="block text-sm text-white/70 mb-2">
                    Your Name
                  </label>
                  <input
                    required
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-4 py-3 text-white outline-none focus:border-spark-mint/50 placeholder:text-white/25"
                  />
                </div>

                <div>
                  <label className="block text-sm text-white/70 mb-2">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-4 py-3 text-white outline-none focus:border-spark-mint/50 placeholder:text-white/25"
                  />
                </div>

                <div>
                  <label className="block text-sm text-white/70 mb-2">
                    Your Message
                  </label>
                  <textarea
                    required
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Write your message..."
                    className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-4 py-3 text-white outline-none focus:border-spark-mint/50 placeholder:text-white/25 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-spark-mint text-spark-forest px-7 py-3 font-semibold hover:scale-105 transition"
                >
                  Send Message <Send size={16} />
                </button>

              </form>
            )}

          </div>
        </div>

      </div>
    </main>
  );
}
