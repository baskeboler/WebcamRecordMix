export interface RecordingOptions {
  videoQuality: '720p' | '1080p' | '4k';
  frameRate: 24 | 30 | 60;
  audioSampleRate: 44100 | 48000 | 96000;
  outputFormat: 'webm' | 'mp4';
  audioCodec: 'opus' | 'aac' | 'mp3';
}

export class MediaRecorderManager {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private startTime: number = 0;

  async createRecorder(
    videoStream: MediaStream, 
    audioStream: MediaStream,
    options: RecordingOptions
  ): Promise<MediaRecorder> {
    // Combine video and audio streams
    const combinedStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioStream.getAudioTracks()
    ]);

    const mimeType = this.getMimeType(options.outputFormat, options.audioCodec);
    
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      throw new Error(`MIME type ${mimeType} is not supported`);
    }

    this.recordedChunks = [];
    this.mediaRecorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: this.getVideoBitrate(options.videoQuality),
      audioBitsPerSecond: this.getAudioBitrate(options.audioSampleRate),
    });

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    return this.mediaRecorder;
  }

  startRecording(): void {
    if (!this.mediaRecorder) {
      throw new Error('MediaRecorder not initialized');
    }

    this.startTime = Date.now();
    this.mediaRecorder.start(100); // Collect data every 100ms
  }

  stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('MediaRecorder not initialized'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { 
          type: this.mediaRecorder!.mimeType 
        });
        resolve(blob);
      };

      this.mediaRecorder.onerror = (event) => {
        reject(new Error('Recording failed'));
      };

      this.mediaRecorder.stop();
    });
  }

  getDuration(): number {
    return Math.floor((Date.now() - this.startTime) / 1000);
  }

  isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording';
  }

  private getMimeType(format: string, audioCodec: string): string {
    switch (format) {
      case 'webm':
        return `video/webm;codecs=vp9,${audioCodec}`;
      case 'mp4':
        return `video/mp4;codecs=h264,${audioCodec}`;
      default:
        return 'video/webm;codecs=vp9,opus';
    }
  }

  private getVideoBitrate(quality: string): number {
    switch (quality) {
      case '720p': return 2500000; // 2.5 Mbps
      case '1080p': return 5000000; // 5 Mbps
      case '4k': return 15000000; // 15 Mbps
      default: return 5000000;
    }
  }

  private getAudioBitrate(sampleRate: number): number {
    switch (sampleRate) {
      case 44100: return 128000; // 128 kbps
      case 48000: return 192000; // 192 kbps
      case 96000: return 256000; // 256 kbps
      default: return 128000;
    }
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
