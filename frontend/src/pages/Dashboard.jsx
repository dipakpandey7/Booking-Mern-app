import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  MapPin,
  Calendar,
  Sparkles,
  ArrowRight,
  FileText,
  Plane,
} from 'lucide-react';
import { bookingAPI, itineraryAPI } from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes, itinerariesRes] = await Promise.all([
          bookingAPI.getAll(),
          itineraryAPI.getAll(),
        ]);
        setBookings(bookingsRes.data.data.bookings);
        setItineraries(itinerariesRes.data.data.itineraries);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const processedBookings = bookings.filter((b) => b.status === 'processed');
  const readyItineraries = itineraries.filter((i) => i.status === 'ready');

  return (
    <div className="animate-fade-in px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="font-display mb-2 text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600">Overview of your travel documents and itineraries</p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: 'Documents Uploaded',
              value: bookings.length,
              icon: FileText,
              color: 'bg-blue-100 text-blue-600',
            },
            {
              label: 'Processed Bookings',
              value: processedBookings.length,
              icon: Plane,
              color: 'bg-green-100 text-green-600',
            },
            {
              label: 'Itineraries Created',
              value: readyItineraries.length,
              icon: MapPin,
              color: 'bg-purple-100 text-purple-600',
            },
          ].map((stat) => (
            <div key={stat.label} className="card flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-sm text-slate-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            to="/upload"
            className="group card flex items-center gap-4 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 transition group-hover:bg-brand-200">
              <Upload className="h-7 w-7 text-brand-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900">Upload Documents</h3>
              <p className="text-sm text-slate-500">Add flight tickets, hotel bookings & more</p>
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600" />
          </Link>

          <Link
            to="/history"
            className="group card flex items-center gap-4 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 transition group-hover:bg-purple-200">
              <Calendar className="h-7 w-7 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900">View History</h3>
              <p className="text-sm text-slate-500">Browse all your past itineraries</p>
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-purple-600" />
          </Link>
        </div>

        {/* Recent Itineraries */}
        <div className="card">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent Itineraries</h2>
            <Link to="/history" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>

          {readyItineraries.length === 0 ? (
            <div className="py-12 text-center">
              <Sparkles className="mx-auto mb-4 h-12 w-12 text-slate-300" />
              <p className="mb-2 font-medium text-slate-600">No itineraries yet</p>
              <p className="mb-6 text-sm text-slate-500">
                Upload your travel documents to generate your first itinerary
              </p>
              <Link to="/upload" className="btn-primary">
                <Upload className="h-4 w-4" />
                Upload Documents
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {readyItineraries.slice(0, 5).map((itinerary) => (
                <Link
                  key={itinerary.id}
                  to={`/itinerary/${itinerary.id}`}
                  className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-brand-200 hover:bg-brand-50/50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100">
                    <MapPin className="h-5 w-5 text-brand-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{itinerary.title}</p>
                    <p className="text-sm text-slate-500">
                      {itinerary.destination} · {itinerary.days?.length || 0} days
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
