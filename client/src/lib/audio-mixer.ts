export class AudioMixer {
  private audioContext: AudioContext | null = null;
  private microphoneSource: MediaStreamAudioSourceNode | null = null;
  private musicSource: MediaElementAudioSourceNode | null = null;
  private microphoneGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private destination: MediaStreamAudioDestinationNode | null = null;
  private musicElement: HTMLAudioElement | null = null;

  async initialize(): Promise<void> {
    this.audioContext = new AudioContext();
    
    // Create gain nodes for mixing
    this.microphoneGain = this.audioContext.createGain();
    this.musicGain = this.audioContext.createGain();
    this.masterGain = this.audioContext.createGain();
    this.analyser = this.audioContext.createAnalyser();
    this.destination = this.audioContext.createMediaStreamDestination();

    // Set up the audio graph
    this.microphoneGain.connect(this.masterGain);
    this.musicGain.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.destination);

    // Configure analyser
    this.analyser.fftSize = 256;
  }

  async connectMicrophone(stream: MediaStream): Promise<void> {
    if (!this.audioContext || !this.microphoneGain) {
      throw new Error('AudioMixer not initialized');
    }

    this.microphoneSource = this.audioContext.createMediaStreamSource(stream);
    this.microphoneSource.connect(this.microphoneGain);
  }

  async loadBackgroundMusic(audioFile: File): Promise<void> {
    if (!this.audioContext || !this.musicGain) {
      throw new Error('AudioMixer not initialized');
    }

    // Create audio element and load the file
    this.musicElement = new Audio();
    this.musicElement.src = URL.createObjectURL(audioFile);
    this.musicElement.loop = true;

    // Create source node from audio element
    this.musicSource = this.audioContext.createMediaElementSource(this.musicElement);
    this.musicSource.connect(this.musicGain);
  }

  setMicrophoneGain(value: number): void {
    if (this.microphoneGain) {
      this.microphoneGain.gain.value = value;
    }
  }

  setMusicGain(value: number): void {
    if (this.musicGain) {
      this.musicGain.gain.value = value;
    }
  }

  setMasterGain(value: number): void {
    if (this.masterGain) {
      this.masterGain.gain.value = value;
    }
  }

  startBackgroundMusic(): void {
    if (this.musicElement) {
      this.musicElement.play();
    }
  }

  stopBackgroundMusic(): void {
    if (this.musicElement) {
      this.musicElement.pause();
      this.musicElement.currentTime = 0;
    }
  }

  getAudioLevel(): number {
    if (!this.analyser) return 0;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      sum += dataArray[i];
    }
    
    return sum / bufferLength / 255; // Normalize to 0-1
  }

  getMixedStream(): MediaStream | null {
    return this.destination?.stream || null;
  }

  dispose(): void {
    if (this.musicElement) {
      this.musicElement.pause();
      URL.revokeObjectURL(this.musicElement.src);
    }
    
    if (this.audioContext) {
      this.audioContext.close();
    }
    
    this.audioContext = null;
    this.microphoneSource = null;
    this.musicSource = null;
    this.microphoneGain = null;
    this.musicGain = null;
    this.masterGain = null;
    this.analyser = null;
    this.destination = null;
    this.musicElement = null;
  }
}
