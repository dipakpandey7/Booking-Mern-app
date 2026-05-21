import { useCallback, useState } from 'react';
import { Upload, FileText, Image, X, CheckCircle2 } from 'lucide-react';

const ACCEPTED_TYPES = {
  'application/pdf': { icon: FileText, label: 'PDF' },
  'image/jpeg': { icon: Image, label: 'JPEG' },
  'image/jpg': { icon: Image, label: 'JPG' },
  'image/png': { icon: Image, label: 'PNG' },
  'image/webp': { icon: Image, label: 'WebP' },
};

const FileDropzone = ({ onFilesSelected, multiple = true, maxFiles = 5 }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const validateAndSetFiles = useCallback(
    (files) => {
      const validFiles = Array.from(files).filter((file) =>
        Object.keys(ACCEPTED_TYPES).includes(file.type)
      );

      const limited = multiple ? validFiles.slice(0, maxFiles) : validFiles.slice(0, 1);
      setSelectedFiles(limited);
      onFilesSelected(limited);
    },
    [multiple, maxFiles, onFilesSelected]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndSetFiles(e.dataTransfer.files);
  };

  const handleFileInput = (e) => {
    validateAndSetFiles(e.target.files);
  };

  const removeFile = (index) => {
    const updated = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updated);
    onFilesSelected(updated);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
          isDragging
            ? 'border-brand-500 bg-brand-50 scale-[1.02]'
            : 'border-slate-300 bg-slate-50/50 hover:border-brand-400 hover:bg-brand-50/30'
        }`}
      >
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp,.gif"
          multiple={multiple}
          onChange={handleFileInput}
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label="Upload travel documents"
        />

        <div className="pointer-events-none">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100">
            <Upload className={`h-8 w-8 ${isDragging ? 'text-brand-600' : 'text-brand-500'}`} />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-slate-800">
            {isDragging ? 'Drop your files here' : 'Drag & drop your travel documents'}
          </h3>
          <p className="mb-4 text-sm text-slate-500">
            or click to browse — PDF, JPG, PNG, WebP up to 10MB
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Flight Tickets', 'Hotel Bookings', 'Train/Bus Tickets'].map((type) => (
              <span key={type} className="badge bg-brand-100 text-brand-700">
                {type}
              </span>
            ))}
          </div>
        </div>
      </div>

      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">
            {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
          </p>
          {selectedFiles.map((file, index) => {
            const typeInfo = ACCEPTED_TYPES[file.type] || { icon: FileText, label: 'File' };
            const Icon = typeInfo.icon;

            return (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                  <Icon className="h-5 w-5 text-slate-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{file.name}</p>
                  <p className="text-xs text-slate-500">
                    {typeInfo.label} · {formatSize(file.size)}
                  </p>
                </div>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
                <button
                  onClick={() => removeFile(index)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FileDropzone;
