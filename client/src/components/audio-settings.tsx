import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Volume2, Music, Mic, MicOff, VolumeX, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AudioSettingsProps {
  microphoneGain: number;
  musicGain: number;
  masterGain: number;
  microphoneLevel: number;
  musicLevel: number;
  audioLevel: number;
  backgroundMusic: File | null;
  onMicrophoneGainChange: (value: number) => void;
  onMusicGainChange: (value: number) => void;
  onMasterGainChange: (value: number) => void;
  onBackgroundMusicUpload: (file: File) => void;
  onRemoveBackgroundMusic: () => void;
}

export function AudioSettings({
  microphoneGain,
  musicGain,
  masterGain,
  microphoneLevel,
  musicLevel,
  audioLevel,
  backgroundMusic,
  onMicrophoneGainChange,
  onMusicGainChange,
  onMasterGainChange,
  onBackgroundMusicUpload,
  onRemoveBackgroundMusic,
}: AudioSettingsProps) {
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('audio/')) {
        toast({
          title: 'Invalid file type',
          description: 'Please select an audio file (MP3, WAV, M4A, etc.)',
          variant: 'destructive',
        });
        return;
      }
      onBackgroundMusicUpload(file);
      toast({
        title: 'Music loaded',
        description: `${file.name} has been loaded successfully`,
      });
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center">
          <Volume2 className="mr-2 text-primary" size={20} />
          Audio Settings
        </h3>
        
        <div className="space-y-4">
          {/* Background Music Upload */}
          <div>
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Background Music
            </Label>
            
            {!backgroundMusic ? (
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-primary transition-colors">
                <input 
                  type="file" 
                  id="musicUpload" 
                  accept="audio/*" 
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <label htmlFor="musicUpload" className="cursor-pointer">
                  <Music className="mx-auto mb-2 text-gray-400" size={32} />
                  <p className="text-sm text-gray-600 dark:text-gray-400">Click to upload music file</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">MP3, WAV, M4A supported</p>
                </label>
              </div>
            ) : (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Music className="text-primary mr-2" size={16} />
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                      {backgroundMusic.name}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onRemoveBackgroundMusic}
                    className="text-red-500 hover:text-red-700 h-6 w-6 p-0"
                  >
                    <X size={14} />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Audio Levels */}
          <div className="space-y-4">
            {/* Microphone Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Microphone
                </Label>
                <span className="text-xs text-gray-500">{Math.round(microphoneGain * 100)}%</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mic className="text-gray-400" size={16} />
                <Input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={microphoneGain * 100}
                  onChange={(e) => onMicrophoneGainChange(parseInt(e.target.value) / 100)}
                  className="flex-1 h-2"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-gray-600 h-6 w-6 p-0"
                >
                  <MicOff size={14} />
                </Button>
              </div>
              {/* Mic Level Indicator */}
              <div className="mt-2 bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-success h-full transition-all duration-150"
                  style={{ width: `${microphoneLevel * 100}%` }}
                />
              </div>
            </div>

            {/* Music Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Background Music
                </Label>
                <span className="text-xs text-gray-500">{Math.round(musicGain * 100)}%</span>
              </div>
              <div className="flex items-center space-x-3">
                <Music className="text-gray-400" size={16} />
                <Input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={musicGain * 100}
                  onChange={(e) => onMusicGainChange(parseInt(e.target.value) / 100)}
                  className="flex-1 h-2"
                  disabled={!backgroundMusic}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-gray-600 h-6 w-6 p-0"
                  disabled={!backgroundMusic}
                >
                  <VolumeX size={14} />
                </Button>
              </div>
              {/* Music Level Indicator */}
              <div className="mt-2 bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-primary h-full transition-all duration-150"
                  style={{ width: `${musicLevel * 100}%` }}
                />
              </div>
            </div>

            {/* Master Output Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Master Output
                </Label>
                <span className="text-xs text-gray-500">{Math.round(masterGain * 100)}%</span>
              </div>
              <div className="flex items-center space-x-3">
                <Volume2 className="text-gray-400" size={16} />
                <Input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={masterGain * 100}
                  onChange={(e) => onMasterGainChange(parseInt(e.target.value) / 100)}
                  className="flex-1 h-2"
                />
              </div>
              {/* Master Level Indicator */}
              <div className="mt-2 bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-success to-warning h-full transition-all duration-150"
                  style={{ width: `${audioLevel * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
