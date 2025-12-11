import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Photo } from '@/types/daily-log';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Upload, X, Image, ChevronLeft, ChevronRight, GripVertical } from 'lucide-react';

interface PhotoUploadZoneProps {
  photos: Photo[];
  onPhotosChange: (photos: Photo[]) => void;
}

// Sample construction photos for demo
const samplePhotos = [
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80',
  'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80',
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&q=80',
  'https://images.unsplash.com/photo-1517581177684-1a54e4e6e6f3?w=400&q=80',
];

export function PhotoUploadZone({ photos, onPhotosChange }: PhotoUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [editingCaption, setEditingCaption] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    // In a real app, handle file upload here
    // For demo, add a sample photo
    addSamplePhoto();
  }, [photos]);

  const addSamplePhoto = () => {
    const newPhoto: Photo = {
      id: `photo-${Date.now()}`,
      url: samplePhotos[photos.length % samplePhotos.length],
      caption: '',
      order: photos.length,
    };
    onPhotosChange([...photos, newPhoto]);
  };

  const handleRemovePhoto = (id: string) => {
    onPhotosChange(photos.filter(p => p.id !== id).map((p, i) => ({ ...p, order: i })));
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    onPhotosChange(photos.map(p => p.id === id ? { ...p, caption } : p));
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const navigateLightbox = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setLightboxIndex(i => (i > 0 ? i - 1 : photos.length - 1));
    } else {
      setLightboxIndex(i => (i < photos.length - 1 ? i + 1 : 0));
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={addSamplePhoto}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200",
          isDragging
            ? "border-primary bg-primary/10"
            : "border-border hover:border-muted-foreground hover:bg-muted/20"
        )}
      >
        <Upload className={cn(
          "w-10 h-10 mx-auto mb-3 transition-colors",
          isDragging ? "text-primary" : "text-muted-foreground"
        )} />
        <p className="text-sm font-medium text-foreground">
          {isDragging ? '拖放照片到此处' : '拖放照片或点击浏览'}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          支持 JPG、PNG 格式，单张最大 10MB
        </p>
      </div>

      {/* Photo Grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="group relative aspect-square rounded-lg overflow-hidden bg-muted animate-scale-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <img
                src={photo.url}
                alt={photo.caption || `Photo ${index + 1}`}
                className="w-full h-full object-cover cursor-pointer transition-transform duration-200 group-hover:scale-105"
                onClick={() => openLightbox(index)}
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  {editingCaption === photo.id ? (
                    <Input
                      value={photo.caption || ''}
                      onChange={(e) => handleUpdateCaption(photo.id, e.target.value)}
                      onBlur={() => setEditingCaption(null)}
                      onKeyDown={(e) => e.key === 'Enter' && setEditingCaption(null)}
                      placeholder="添加说明..."
                      className="h-7 text-xs bg-black/50 border-none text-white placeholder:text-white/50"
                      autoFocus
                    />
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCaption(photo.id);
                      }}
                      className="text-xs text-white/80 hover:text-white truncate block w-full text-left"
                    >
                      {photo.caption || '添加说明...'}
                    </button>
                  )}
                </div>
              </div>

              {/* Remove Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemovePhoto(photo.id);
                }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-destructive"
              >
                <X className="w-3 h-3" />
              </button>

              {/* Drag Handle */}
              <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-grab">
                <GripVertical className="w-3 h-3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Photo Count */}
      {photos.length > 0 && (
        <p className="text-xs text-muted-foreground text-center">
          已添加 {photos.length} 张照片
        </p>
      )}

      {/* Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl bg-black/95 border-none">
          <DialogHeader>
            <DialogTitle className="text-white">
              {photos[lightboxIndex]?.caption || `照片 ${lightboxIndex + 1} / ${photos.length}`}
            </DialogTitle>
          </DialogHeader>
          <div className="relative">
            {photos[lightboxIndex] && (
              <img
                src={photos[lightboxIndex].url.replace('w=400', 'w=1200')}
                alt={photos[lightboxIndex].caption || ''}
                className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
              />
            )}
            
            {/* Navigation */}
            {photos.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigateLightbox('prev')}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70"
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigateLightbox('next')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70"
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </>
            )}
          </div>
          
          {/* Thumbnail Strip */}
          {photos.length > 1 && (
            <div className="flex gap-2 justify-center mt-4 overflow-x-auto pb-2">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  onClick={() => setLightboxIndex(index)}
                  className={cn(
                    "w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 transition-all",
                    index === lightboxIndex
                      ? "ring-2 ring-primary"
                      : "opacity-50 hover:opacity-100"
                  )}
                >
                  <img
                    src={photo.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
