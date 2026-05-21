import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import FileDropzone from '../components/FileDropzone';
import LoadingSpinner from '../components/LoadingSpinner';
import { bookingAPI, itineraryAPI } from '../api/axios';

const Upload = () => {
  const [files, setFiles] = useState([]);
  const [uploadResults, setUploadResults] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [title, setTitle] = useState('');
  const navigate = useNavigate();

  const handleFilesSelected = useCallback((selectedFiles) => {
    setFiles(selectedFiles);
    setUploadResults([]);
  }, []);

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select at least one file');
      return;
    }

    setUploading(true);
    setUploadResults([]);

    try {
      const formData = new FormData();

      if (files.length === 1) {
        formData.append('document', files[0]);
        const { data } = await bookingAPI.upload(formData);
        setUploadResults([
          {
            id: data.data.booking.id,
            filename: data.data.booking.originalFilename,
            status: 'processed',
            documentType: data.data.booking.documentType,
          },
        ]);
        toast.success('Document uploaded and processed!');
      } else {
        files.forEach((file) => formData.append('documents', file));
        const { data } = await bookingAPI.uploadMultiple(formData);
        setUploadResults(data.data.results);
        toast.success(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerate = async () => {
    const processedIds = uploadResults
      .filter((r) => r.status === 'processed')
      .map((r) => r.id);

    if (processedIds.length === 0) {
      toast.error('No processed documents available. Upload documents first.');
      return;
    }

    setGenerating(true);

    try {
      const { data } = await itineraryAPI.create({
        bookingIds: processedIds,
        title: title || undefined,
      });

      toast.success('Itinerary generated successfully!');
      navigate(`/itinerary/${data.data.itinerary.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate itinerary');
    } finally {
      setGenerating(false);
    }
  };

  const processedCount = uploadResults.filter((r) => r.status === 'processed').length;

  const docTypeBadge = (type) => {
    const colors = {
      flight: 'bg-blue-100 text-blue-700',
      hotel: 'bg-green-100 text-green-700',
      train: 'bg-purple-100 text-purple-700',
      bus: 'bg-yellow-100 text-yellow-700',
      other: 'bg-slate-100 text-slate-700',
      unknown: 'bg-slate-100 text-slate-600',
    };
    return colors[type] || colors.other;
  };

  return (
    <div className="animate-fade-in px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="font-display mb-2 text-3xl font-bold text-slate-900">Upload Documents</h1>
          <p className="text-slate-600">
            Upload your travel booking documents and we&apos;ll extract the details automatically
          </p>
        </div>

        {/* Step 1: Upload */}
        <div className="card mb-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
              1
            </span>
            <h2 className="text-lg font-semibold text-slate-900">Select Documents</h2>
          </div>

          <FileDropzone onFilesSelected={handleFilesSelected} />

          {files.length > 0 && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="btn-primary mt-4 w-full"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing documents...
                </>
              ) : (
                <>Upload & Extract ({files.length} file{files.length > 1 ? 's' : ''})</>
              )}
            </button>
          )}
        </div>

        {/* Upload Results */}
        {uploadResults.length > 0 && (
          <div className="card mb-6 animate-slide-up">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                2
              </span>
              <h2 className="text-lg font-semibold text-slate-900">Extraction Results</h2>
            </div>

            <div className="space-y-3">
              {uploadResults.map((result) => (
                <div
                  key={result.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"
                >
                  {result.status === 'processed' ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800">
                      {result.filename || result.originalFilename}
                    </p>
                    <div className="flex items-center gap-2">
                      {result.documentType && (
                        <span className={`badge ${docTypeBadge(result.documentType)}`}>
                          {result.documentType}
                        </span>
                      )}
                      <span
                        className={`text-xs ${result.status === 'processed' ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {result.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Generate */}
        {processedCount > 0 && (
          <div className="card animate-slide-up">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                3
              </span>
              <h2 className="text-lg font-semibold text-slate-900">Generate Itinerary</h2>
            </div>

            <div className="mb-4">
              <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-slate-700">
                Trip title (optional)
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
                placeholder="e.g., Summer Trip to Paris"
              />
            </div>

            <p className="mb-4 text-sm text-slate-500">
              {processedCount} processed document{processedCount > 1 ? 's' : ''} ready for itinerary
              generation
            </p>

            <button onClick={handleGenerate} disabled={generating} className="btn-primary w-full">
              {generating ? (
                <>
                  <LoadingSpinner size="sm" />
                  Generating your itinerary...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate AI Itinerary
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;
