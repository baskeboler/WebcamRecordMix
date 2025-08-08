import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, AlertCircle } from 'lucide-react';

interface VideoPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  hasPermission: boolean;
  isLoading: boolean;
  error: string | null;
  isRecording: boolean;
  duration: number;
  onRequestCameraAccess: () => void;
}

export function VideoPreview({
  videoRef,
  hasPermission,
  isLoading,
  error,
  isRecording,
  duration,
  onRequestCameraAccess,
}: VideoPreviewProps) {
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="overflow-hidden">
      <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 border-b">
        <h2 className="text-lg font-medium text-gray-800 dark:text-gray-200 flex items-center">
          <Camera className="mr-2 text-primary" size={20} />
          Video Preview
        </h2>
      </div>
      
      <CardContent className="p-0">
        <div className="relative">
          <video
            ref={videoRef}
            className="w-full h-96 bg-gray-900 object-cover"
            autoPlay
            muted
            playsInline
          />
          
          {/* Recording Indicator */}
          {isRecording && (
            <div className="absolute top-4 left-4">
              <div className="flex items-center bg-secondary text-white px-3 py-2 rounded-full animate-pulse">
                <div className="w-3 h-3 bg-white rounded-full mr-2 animate-ping"></div>
                <span className="text-sm font-medium">REC</span>
                <span className="ml-2 text-sm">{formatDuration(duration)}</span>
              </div>
            </div>
          )}

          {/* Camera Permission Message */}
          {!hasPermission && !isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-800 text-white">
              <div className="text-center">
                <Camera className="mx-auto mb-4 text-gray-400" size={48} />
                <p className="text-lg mb-2">Camera Access Required</p>
                <p className="text-sm text-gray-300 mb-4">
                  Please allow camera permissions to start recording
                </p>
                <Button 
                  onClick={onRequestCameraAccess}
                  className="bg-primary hover:bg-primary-dark"
                >
                  Enable Camera
                </Button>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-800 text-white">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-lg">Connecting to camera...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-800 text-white">
              <div className="text-center max-w-md mx-4">
                <AlertCircle className="mx-auto mb-4 text-red-400" size={48} />
                <p className="text-lg mb-2">Camera Error</p>
                <p className="text-sm text-gray-300 mb-4">{error}</p>
                <Button 
                  onClick={onRequestCameraAccess}
                  className="bg-primary hover:bg-primary-dark"
                >
                  Retry
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
