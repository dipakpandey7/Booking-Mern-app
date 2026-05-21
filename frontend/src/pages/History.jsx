import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Trash2,
  Share2,
  Eye,
  Sparkles,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { itineraryAPI } from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

const History = () => {
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchItineraries = async () => {
    try {
      const { data } = await itineraryAPI.getAll();
      setItineraries(data.data.itineraries);
    } catch (error) {
      toast.error('Failed to load itineraries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItineraries();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this itinerary?')) return;

    setDeletingId(id);
    try {
      await itineraryAPI.delete(id);
      setItineraries((prev) => prev.filter((it) => it.id !== id));
      toast.success('Itinerary deleted');
    } catch {
      toast.error('Failed to delete itinerary');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display mb-2 text-3xl font-bold text-slate-900">
              Itinerary History
            </h1>
            <p className="text-slate-600">
              {itineraries.length} itinerary{itineraries.length !== 1 ? 's' : ''} created
            </p>
          </div>
          <Link to="/upload" className="btn-primary">
            <Upload className="h-4 w-4" />
            New Upload
          </Link>
        </div>

        {itineraries.length === 0 ? (
          <div className="card py-16 text-center">
            <Sparkles className="mx-auto mb-4 h-16 w-16 text-slate-300" />
            <h2 className="mb-2 text-xl font-semibold text-slate-700">No itineraries yet</h2>
            <p className="mb-6 text-slate-500">
              Upload your travel documents to create your first AI-powered itinerary
            </p>
            <Link to="/upload" className="btn-primary">
              <Upload className="h-4 w-4" />
              Upload Documents
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {itineraries.map((itinerary) => (
              <div
                key={itinerary.id}
                className="card group transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <span
                    className={`badge ${
                      itinerary.status === 'ready'
                        ? 'bg-green-100 text-green-700'
                        : itinerary.status === 'failed'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {itinerary.status}
                  </span>
                </div>

                <h3 className="mb-1 text-lg font-semibold text-slate-900">{itinerary.title}</h3>
                <p className="mb-3 text-sm text-slate-500">{itinerary.destination || '—'}</p>

                <div className="mb-4 flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(itinerary.startDate)} — {formatDate(itinerary.endDate)}
                  </span>
                  <span>{itinerary.days?.length || 0} days</span>
                  {itinerary.isPublic && (
                    <span className="flex items-center gap-1 text-brand-600">
                      <Share2 className="h-3.5 w-3.5" />
                      Shared
                    </span>
                  )}
                </div>

                <div className="flex gap-2 border-t border-slate-100 pt-4">
                  <Link
                    to={`/itinerary/${itinerary.id}`}
                    className="btn-primary flex-1 !py-2 !text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <button
                    onClick={() => handleDelete(itinerary.id)}
                    disabled={deletingId === itinerary.id}
                    className="btn-secondary !py-2 !px-3 !text-xs text-red-600 hover:!bg-red-50"
                  >
                    {deletingId === itinerary.id ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
