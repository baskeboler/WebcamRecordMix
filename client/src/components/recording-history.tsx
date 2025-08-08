import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Play, Trash2, Video } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { formatDuration, formatFileSize } from '@/lib/media-recorder-utils';
import type { Recording } from '@shared/schema';

interface RecordingHistoryProps {
  onRecordingComplete?: () => void;
}

export function RecordingHistory({ onRecordingComplete }: RecordingHistoryProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recordings = [], isLoading } = useQuery<Recording[]>({
    queryKey: ['/api/recordings'],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/recordings/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/recordings'] });
      toast({
        title: 'Recording deleted',
        description: 'The recording has been deleted successfully',
      });
    },
    onError: () => {
      toast({
        title: 'Delete failed',
        description: 'Failed to delete the recording. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleDownload = async (recording: Recording) => {
    try {
      const response = await fetch(`/api/recordings/${recording.id}/download`);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = recording.originalFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: 'Download started',
        description: `Downloading ${recording.originalFilename}`,
      });
    } catch (error) {
      toast({
        title: 'Download failed',
        description: 'Failed to download the recording. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const formatTimestamp = (dateString: string | Date) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hr ago`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
            <Download className="mr-2 text-primary" size={20} />
            Recent Recordings
          </h3>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 animate-pulse">
                <div className="bg-gray-300 dark:bg-gray-600 h-4 w-3/4 rounded mb-2"></div>
                <div className="bg-gray-300 dark:bg-gray-600 h-3 w-1/2 rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
          <Download className="mr-2 text-primary" size={20} />
          Recent Recordings
        </h3>
        
        <div className="space-y-3">
          {recordings.length > 0 ? (
            recordings.map((recording) => (
              <div key={recording.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                      {recording.originalFilename}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDuration(recording.duration)} • {formatFileSize(recording.fileSize)} • {formatTimestamp(recording.createdAt)}
                      {recording.hasBackgroundMusic && ' • With Music'}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(recording)}
                      className="text-success hover:text-green-600 h-8 w-8 p-0"
                      title="Download recording"
                    >
                      <Download size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMutation.mutate(recording.id)}
                      disabled={deleteMutation.isPending}
                      className="text-error hover:text-red-600 h-8 w-8 p-0"
                      title="Delete recording"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-400">
              <Video className="mx-auto mb-3" size={48} />
              <p className="text-sm">No recordings yet</p>
              <p className="text-xs">Start recording to see your videos here</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
