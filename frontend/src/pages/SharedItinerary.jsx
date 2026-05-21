import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  Plane,
  Hotel,
  Utensils,
  Bus,
  Lightbulb,
  Luggage,
  User,
  Eye,
} from 'lucide-react';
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

const SharedItinerary = () => {
  const { token } = useParams();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchShared = async () => {
      try {
        const { data } = await itineraryAPI.getShared(token);
        setItinerary(data.data.itinerary);
      } catch {
        setError('This itinerary is not available or sharing has been disabled.');
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchShared();
  }, [token]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !itinerary) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <MapPin className="mb-4 h-16 w-16 text-slate-300" />
        <h1 className="mb-2 text-2xl font-bold text-slate-800">Itinerary Not Found</h1>
        <p className="mb-6 text-slate-500">{error}</p>
        <Link to="/" className="btn-primary">
          Go to TripForge
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Shared banner */}
      <div className="bg-brand-600 px-4 py-3 text-center text-sm text-white">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          Shared itinerary by {itinerary.sharedBy}
          {itinerary.viewCount > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 opacity-80">
              · <Eye className="h-3.5 w-3.5" /> {itinerary.viewCount} views
            </span>
          )}
        </span>
      </div>

      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="card mb-6 overflow-hidden !p-0">
            <div className="bg-gradient-to-r from-brand-600 to-brand-800 p-8 text-white">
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
                <span className="flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  {itinerary.sharedBy}
                </span>
              </div>
              {itinerary.summary && (
                <p className="mt-4 text-brand-100 leading-relaxed">{itinerary.summary}</p>
              )}
            </div>
          </div>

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
                    return (
                      <div
                        key={idx}
                        className="flex gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <Icon className="h-5 w-5 shrink-0 text-slate-500" />
                        <div>
                          <div className="flex items-center gap-2">
                            {activity.time && (
                              <span className="text-xs font-medium text-brand-600">
                                {activity.time}
                              </span>
                            )}
                            <h3 className="font-medium text-slate-900">{activity.title}</h3>
                          </div>
                          {activity.description && (
                            <p className="mt-1 text-sm text-slate-600">{activity.description}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {itinerary.travelTips?.length > 0 && (
              <div className="card">
                <h3 className="mb-4 flex items-center gap-2 font-semibold">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                  Travel Tips
                </h3>
                <ul className="space-y-2">
                  {itinerary.travelTips.map((tip, i) => (
                    <li key={i} className="text-sm text-slate-600">
                      • {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {itinerary.packingList?.length > 0 && (
              <div className="card">
                <h3 className="mb-4 flex items-center gap-2 font-semibold">
                  <Luggage className="h-5 w-5 text-brand-600" />
                  Packing List
                </h3>
                <ul className="space-y-2">
                  {itinerary.packingList.map((item, i) => (
                    <li key={i} className="text-sm text-slate-600">
                      ☐ {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-10 text-center">
            <p className="mb-4 text-slate-500">Want to create your own travel itinerary?</p>
            <Link to="/register" className="btn-primary">
              Get Started with TripForge
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedItinerary;
