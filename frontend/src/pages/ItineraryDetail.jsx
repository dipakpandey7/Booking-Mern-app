import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Clock,
  Share2,
  Copy,
  Check,
  ArrowLeft,
  Sparkles,
  Lightbulb,
  Luggage,
  Plane,
  Hotel,
  Utensils,
  Bus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { itineraryAPI } from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

const activityIcons = {
  flight: Plane,
  hotel: Hotel,
  transport: Bus,
  meal: Utensils,
  activity: MapPin,
  other: Clock,
};

const activityColors = {
  flight: 'border-blue-200 bg-blue-50',
  hotel: 'border-green-200 bg-green-50',
  transport: 'border-purple-200 bg-purple-50',
  meal: 'border-orange-200 bg-orange-50',
  activity: 'border-brand-200 bg-brand-50',
  other: 'border-slate-200 bg-slate-50',
};

const ItineraryDetail = () => {
  const { id } = useParams();
  const [itinerary, setItinerary] = useState(null);
  const [shareUrl, setShareUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchItinerary = async () => {
      try {
        const { data } = await itineraryAPI.getById(id);
        setItinerary(data.data.itinerary);
        setShareUrl(data.data.shareUrl || '');
      } catch {
        toast.error('Failed to load itinerary');
      } finally {
        setLoading(false);
      }
    };

    fetchItinerary();
  }, [id]);

  const handleToggleShare = async () => {
    setSharing(true);
    try {
      const { data } = await itineraryAPI.toggleShare(id, !itinerary.isPublic);
      setItinerary((prev) => ({ ...prev, isPublic: data.data.isPublic }));
      setShareUrl(data.data.shareUrl);
      toast.success(data.message);
    } catch {
      toast.error('Failed to update sharing settings');
    } finally {
      setSharing(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="px-4 py-16 text-center">
        <p className="text-slate-600">Itinerary not found</p>
        <Link to="/history" className="btn-primary mt-4">
          Back to History
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/history"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to History
        </Link>

        {/* Header */}
        <div className="card mb-6 overflow-hidden !p-0">
          <div className="bg-gradient-to-r from-brand-600 to-brand-800 p-8 text-white">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-accent-400" />
                  <span className="text-sm font-medium text-brand-200">AI Generated Itinerary</span>
                </div>
                <h1 className="font-display mb-2 text-3xl font-bold">{itinerary.title}</h1>
                <div className="flex flex-wrap gap-4 text-brand-100">
                  {itinerary.destination && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      {itinerary.destination}
                    </span>
                  )}
                  {(itinerary.startDate || itinerary.endDate) && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      {itinerary.startDate} — {itinerary.endDate}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleToggleShare}
                  disabled={sharing}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    itinerary.isPublic
                      ? 'bg-white/20 text-white hover:bg-white/30'
                      : 'bg-white text-brand-700 hover:bg-brand-50'
                  }`}
                >
                  <Share2 className="h-4 w-4" />
                  {itinerary.isPublic ? 'Sharing On' : 'Enable Sharing'}
                </button>
              </div>
            </div>

            {itinerary.summary && (
              <p className="max-w-2xl text-brand-100 leading-relaxed">{itinerary.summary}</p>
            )}
          </div>

          {itinerary.isPublic && shareUrl && (
            <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <input
                readOnly
                value={shareUrl}
                className="input-field flex-1 !bg-white text-sm"
              />
              <button onClick={handleCopyLink} className="btn-secondary shrink-0">
                {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          )}
        </div>

        {/* Day-by-day */}
        <div className="mb-6 space-y-6">
          {itinerary.days?.map((day) => (
            <div key={day.day} className="card">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 font-display text-sm font-bold text-white">
                  {day.day}
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">{day.title}</h2>
                  {day.date && <p className="text-sm text-slate-500">{day.date}</p>}
                </div>
              </div>

              <div className="space-y-3">
                {day.activities?.map((activity, idx) => {
                  const Icon = activityIcons[activity.type] || Clock;
                  const colorClass = activityColors[activity.type] || activityColors.other;

                  return (
                    <div
                      key={idx}
                      className={`flex gap-4 rounded-xl border p-4 ${colorClass}`}
                    >
                      <div className="flex shrink-0 flex-col items-center gap-1">
                        <Icon className="h-5 w-5 text-slate-600" />
                        {activity.time && (
                          <span className="text-xs font-medium text-slate-500">{activity.time}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-slate-900">{activity.title}</h3>
                        {activity.description && (
                          <p className="mt-1 text-sm text-slate-600">{activity.description}</p>
                        )}
                        {activity.location && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                            <MapPin className="h-3 w-3" />
                            {activity.location}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {day.notes && (
                <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  💡 {day.notes}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Tips & Packing */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {itinerary.travelTips?.length > 0 && (
            <div className="card">
              <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                Travel Tips
              </h3>
              <ul className="space-y-2">
                {itinerary.travelTips.map((tip, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {itinerary.packingList?.length > 0 && (
            <div className="card">
              <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                <Luggage className="h-5 w-5 text-brand-600" />
                Packing List
              </h3>
              <ul className="space-y-2">
                {itinerary.packingList.map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
                    <input type="checkbox" className="rounded border-slate-300 text-brand-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItineraryDetail;
