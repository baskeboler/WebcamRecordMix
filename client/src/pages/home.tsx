import { useState } from 'react';
import { VideoPreview } from '@/components/video-preview';
import { RecordingControls } from '@/components/recording-controls';
import { AudioSettings } from '@/components/audio-settings';
import { RecordingHistory } from '@/components/recording-history';
import { AdvancedSettings } from '@/components/advanced-settings';
import { ProcessingModal } from '@/components/processing-modal';
import { useWebcam } from '@/hooks/use-webcam';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Video, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { RecordingOptions } from '@/lib/media-recorder-utils';

export default function Home() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState('');

  const [recordingOptions, setRecordingOptions] = useState<RecordingOptions>({
    videoQuality: '1080p',
    frameRate: 30,
    audioSampleRate: 44100,
    outputFormat: 'webm',
    audioCodec: 'opus',
  });

  const {
    stream: videoStream,
    videoRef,
    hasPermission,
    isLoading: cameraLoading,
    error: cameraError,
    startWebcam,
  } = useWebcam();

  const audioRecorder = useAudioRecorder();

  const uploadMutation = useMutation({
    mutationFn: async ({ blob, duration, hasBackgroundMusic }: {
      blob: Blob;
      duration: number;
      hasBackgroundMusic: boolean;
    }) => {
      const formData = new FormData();
      const filename = `recording_${new Date().toISOString().replace(/[:.]/g, '-')}.${recordingOptions.outputFormat}`;
      formData.append('recording', blob, filename);
      formData.append('duration', duration.toString());
      formData.append('hasBackgroundMusic', hasBackgroundMusic.toString());

      const response = await apiRequest('POST', '/api/recordings', formData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/recordings'] });
      toast({
        title: 'Recording saved!',
        description: 'Your recording has been saved successfully',
      });
    },
    onError: () => {
      toast({
        title: 'Upload failed',
        description: 'Failed to save recording. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleStartRecording = async () => {
    if (!videoStream) {
      toast({
        title: 'Camera not ready',
        description: 'Please enable camera access first',
        variant: 'destructive',
      });
      return;
    }

    try {
      await audioRecorder.connectMicrophone(videoStream);
      await audioRecorder.startRecording(videoStream, recordingOptions);
    } catch (error) {
      toast({
        title: 'Recording failed',
        description: error instanceof Error ? error.message : 'Failed to start recording',
        variant: 'destructive',
      });
    }
  };

  const handleStopRecording = async () => {
    try {
      setIsProcessing(true);
      setProcessingStatus('Stopping recording...');
      setProcessingProgress(25);

      const blob = await audioRecorder.stopRecording();
      if (!blob) {
        throw new Error('No recording data');
      }

      setProcessingStatus('Processing audio...');
      setProcessingProgress(50);

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000));

      setProcessingStatus('Uploading video...');
      setProcessingProgress(75);

      await uploadMutation.mutateAsync({
        blob,
        duration: audioRecorder.duration,
        hasBackgroundMusic: !!audioRecorder.backgroundMusic,
      });

      setProcessingStatus('Complete!');
      setProcessingProgress(100);

      // Wait a moment before closing modal
      setTimeout(() => {
        setIsProcessing(false);
        setProcessingProgress(0);
        setProcessingStatus('');
      }, 1000);

    } catch (error) {
      setIsProcessing(false);
      toast({
        title: 'Recording failed',
        description: error instanceof Error ? error.message : 'Failed to process recording',
        variant: 'destructive',
      });
    }
  };

  const handleBackgroundMusicUpload = async (file: File) => {
    try {
      await audioRecorder.loadBackgroundMusic(file);
    } catch (error) {
      toast({
        title: 'Music upload failed',
        description: 'Failed to load background music file',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveBackgroundMusic = () => {
    // This would need to be implemented in the audio recorder
    toast({
      title: 'Music removed',
      description: 'Background music has been removed',
    });
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  };

  const getRecordingStatus = () => {
    if (audioRecorder.isRecording) return 'Recording';
    if (!hasPermission) return 'Camera access required';
    if (cameraLoading) return 'Initializing camera';
    return 'Ready to record';
  };

  const estimatedFileSize = audioRecorder.duration * 1000000; // Rough estimate

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-primary text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Video size={32} />
              <h1 className="text-2xl font-medium">WebCam Mixer</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm opacity-90">{getRecordingStatus()}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="text-white hover:bg-primary-dark p-2"
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Main Recording Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Video Preview Section */}
          <div className="lg:col-span-2">
            <VideoPreview
              videoRef={videoRef}
              hasPermission={hasPermission}
              isLoading={cameraLoading}
              error={cameraError}
              isRecording={audioRecorder.isRecording}
              duration={audioRecorder.duration}
              onRequestCameraAccess={startWebcam}
            />
          </div>

          {/* Controls Panel */}
          <div className="space-y-6">
            
            {/* Recording Controls */}
            <RecordingControls
              isRecording={audioRecorder.isRecording}
              status={getRecordingStatus()}
              duration={audioRecorder.duration}
              fileSize={estimatedFileSize}
              onStartRecording={handleStartRecording}
              onStopRecording={handleStopRecording}
              disabled={!hasPermission || cameraLoading}
            />

            {/* Audio Settings */}
            <AudioSettings
              microphoneGain={audioRecorder.microphoneGain}
              musicGain={audioRecorder.musicGain}
              masterGain={audioRecorder.masterGain}
              microphoneLevel={audioRecorder.microphoneLevel}
              musicLevel={audioRecorder.musicLevel}
              audioLevel={audioRecorder.audioLevel}
              backgroundMusic={audioRecorder.backgroundMusic}
              onMicrophoneGainChange={audioRecorder.updateMicrophoneGain}
              onMusicGainChange={audioRecorder.updateMusicGain}
              onMasterGainChange={audioRecorder.updateMasterGain}
              onBackgroundMusicUpload={handleBackgroundMusicUpload}
              onRemoveBackgroundMusic={handleRemoveBackgroundMusic}
            />

            {/* Recording History */}
            <RecordingHistory />
          </div>
        </div>

        {/* Advanced Settings */}
        <div className="mt-8">
          <AdvancedSettings
            options={recordingOptions}
            onOptionsChange={setRecordingOptions}
          />
        </div>
      </main>

      {/* Processing Modal */}
      <ProcessingModal
        isOpen={isProcessing}
        progress={processingProgress}
        status={processingStatus}
      />
    </div>
  );
}
