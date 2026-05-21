import {
  Plane,
  Sparkles,
  Upload,
  MapPin,
  Share2,
  Shield,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: Upload,
    title: 'Upload Any Document',
    description: 'Drop flight tickets, hotel confirmations, or train bookings — PDF or image.',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Extraction',
    description: 'Our AI reads your documents and pulls out dates, destinations, and details.',
    color: 'bg-purple-100 text-purple-600',
  },
  {
    icon: MapPin,
    title: 'Smart Itineraries',
    description: 'Get a day-by-day plan with activities, tips, and packing lists automatically.',
    color: 'bg-green-100 text-green-600',
  },
  {
    icon: Share2,
    title: 'Share Instantly',
    description: 'Generate a shareable link to send your itinerary to travel companions.',
    color: 'bg-orange-100 text-orange-600',
  },
];

const steps = [
  { step: '01', title: 'Upload', desc: 'Drag & drop your booking documents' },
  { step: '02', title: 'Extract', desc: 'AI extracts travel details automatically' },
  { step: '03', title: 'Generate', desc: 'Get a complete day-by-day itinerary' },
  { step: '04', title: 'Share', desc: 'Share with friends via a public link' },
];

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 px-4 py-20 sm:py-28">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-white blur-3xl" />
          <div className="absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-accent-400 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-white/90 backdrop-blur">
              <Sparkles className="h-4 w-4 text-accent-400" />
              AI-Powered Travel Planning
            </div>

            <h1 className="font-display mb-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
              Turn Booking Documents into{' '}
              <span className="bg-gradient-to-r from-accent-400 to-yellow-300 bg-clip-text text-transparent">
                Perfect Itineraries
              </span>
            </h1>

            <p className="mb-10 text-lg text-brand-100 sm:text-xl">
              Upload your flight tickets, hotel bookings, and travel documents. TripForge extracts
              the details and generates a beautiful, shareable itinerary in seconds.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to={isAuthenticated ? '/upload' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 text-base font-bold text-brand-700 shadow-xl transition hover:bg-brand-50"
              >
                {isAuthenticated ? 'Upload Documents' : 'Start Free'}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-8 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Sign In'}
              </Link>
            </div>
          </div>

          {/* Floating cards preview */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: Plane, label: 'Flight to Paris', sub: 'Jun 15 · Air France' },
              { icon: MapPin, label: 'Hotel Le Marais', sub: 'Jun 15-22 · 7 nights' },
              { icon: Clock, label: 'Day 1 Itinerary', sub: 'Arrival · Check-in · Dinner' },
            ].map((item, i) => (
              <div
                key={item.label}
                className="animate-float rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur"
                style={{ animationDelay: `${i * 0.5}s` }}
              >
                <item.icon className="mb-3 h-6 w-6 text-accent-400" />
                <p className="font-semibold text-white">{item.label}</p>
                <p className="text-sm text-brand-200">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <h2 className="font-display mb-4 text-3xl font-bold text-slate-900 sm:text-4xl">
              How It Works
            </h2>
            <p className="mx-auto max-w-2xl text-slate-600">
              From booking document to complete itinerary in four simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 font-display text-xl font-bold text-white shadow-lg shadow-brand-600/30">
                  {item.step}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <h2 className="font-display mb-4 text-3xl font-bold text-slate-900 sm:text-4xl">
              Everything You Need
            </h2>
            <p className="mx-auto max-w-2xl text-slate-600">
              A complete travel planning toolkit powered by artificial intelligence
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="card group transition hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${feature.color}`}
                >
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl bg-gradient-to-r from-brand-600 to-brand-800 p-10 text-center sm:p-14">
            <Shield className="mx-auto mb-4 h-10 w-10 text-brand-200" />
            <h2 className="font-display mb-4 text-3xl font-bold text-white">
              Ready to Plan Your Next Adventure?
            </h2>
            <p className="mb-8 text-brand-100">
              Join TripForge and transform your travel documents into organized itineraries.
            </p>
            <Link
              to={isAuthenticated ? '/upload' : '/register'}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 font-bold text-brand-700 shadow-xl transition hover:bg-brand-50"
            >
              Get Started Now
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
