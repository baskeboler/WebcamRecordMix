import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Settings, ChevronDown } from 'lucide-react';
import type { RecordingOptions } from '@/lib/media-recorder-utils';

interface AdvancedSettingsProps {
  options: RecordingOptions;
  onOptionsChange: (options: RecordingOptions) => void;
}

export function AdvancedSettings({ options, onOptionsChange }: AdvancedSettingsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const updateOption = <K extends keyof RecordingOptions>(
    key: K, 
    value: RecordingOptions[K]
  ) => {
    onOptionsChange({
      ...options,
      [key]: value,
    });
  };

  return (
    <Card>
      <Button
        variant="ghost"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 rounded-t-lg"
      >
        <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 flex items-center">
          <Settings className="mr-2 text-primary" size={20} />
          Advanced Settings
        </h3>
        <ChevronDown
          className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          size={20}
        />
      </Button>
      
      {isExpanded && (
        <CardContent className="border-t px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Video Quality */}
            <div>
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Video Quality
              </Label>
              <Select
                value={options.videoQuality}
                onValueChange={(value: '720p' | '1080p' | '4k') => updateOption('videoQuality', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="720p">720p HD</SelectItem>
                  <SelectItem value="1080p">1080p Full HD</SelectItem>
                  <SelectItem value="4k">4K Ultra HD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Frame Rate */}
            <div>
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Frame Rate
              </Label>
              <Select
                value={options.frameRate.toString()}
                onValueChange={(value: string) => updateOption('frameRate', parseInt(value) as 24 | 30 | 60)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24">24 fps</SelectItem>
                  <SelectItem value="30">30 fps</SelectItem>
                  <SelectItem value="60">60 fps</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Audio Sample Rate */}
            <div>
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Audio Sample Rate
              </Label>
              <Select
                value={options.audioSampleRate.toString()}
                onValueChange={(value: string) => 
                  updateOption('audioSampleRate', parseInt(value) as 44100 | 48000 | 96000)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="44100">44.1 kHz</SelectItem>
                  <SelectItem value="48000">48 kHz</SelectItem>
                  <SelectItem value="96000">96 kHz</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Output Format */}
            <div>
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Output Format
              </Label>
              <Select
                value={options.outputFormat}
                onValueChange={(value: 'webm' | 'mp4') => updateOption('outputFormat', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="webm">WebM</SelectItem>
                  <SelectItem value="mp4">MP4</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Audio Codec */}
            <div>
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Audio Codec
              </Label>
              <Select
                value={options.audioCodec}
                onValueChange={(value: 'opus' | 'aac' | 'mp3') => updateOption('audioCodec', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="opus">Opus</SelectItem>
                  <SelectItem value="aac">AAC</SelectItem>
                  <SelectItem value="mp3">MP3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Noise Reduction */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="noiseReduction"
                checked={true} // Always enabled for now
                disabled
              />
              <Label
                htmlFor="noiseReduction"
                className="text-sm text-gray-700 dark:text-gray-300"
              >
                Enable Noise Reduction
              </Label>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
