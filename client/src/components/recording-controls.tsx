import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Square } from 'lucide-react';
import { formatDuration, formatFileSize } from '@/lib/media-recorder-utils';

interface RecordingControlsProps {
  isRecording: boolean;
  status: string;
  duration: number;
  fileSize: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  disabled?: boolean;
}

export function RecordingControls({
  isRecording,
  status,
  duration,
  fileSize,
  onStartRecording,
  onStopRecording,
  disabled = false,
}: RecordingControlsProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
          <Play className="mr-2 text-primary" size={20} />
          Recording Controls
        </h3>
        
        <div className="space-y-4">
          {/* Start/Stop Buttons */}
          <div className="flex space-x-3">
            <Button
              onClick={onStartRecording}
              disabled={isRecording || disabled}
              className="flex-1 bg-success hover:bg-green-600 text-white font-medium"
              size="lg"
            >
              <Play className="mr-2" size={16} />
              Start Recording
            </Button>
            
            <Button
              onClick={onStopRecording}
              disabled={!isRecording}
              className="flex-1 bg-secondary hover:bg-secondary-dark text-white font-medium"
              size="lg"
            >
              <Square className="mr-2" size={16} />
              Stop Recording
            </Button>
          </div>

          {/* Recording Status */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Status:</span>
              <span className="text-sm text-gray-800 dark:text-gray-200">{status}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Duration:</span>
              <span className="text-sm text-gray-800 dark:text-gray-200 font-mono">
                {formatDuration(duration)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Est. Size:</span>
              <span className="text-sm text-gray-800 dark:text-gray-200">
                {formatFileSize(fileSize)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
