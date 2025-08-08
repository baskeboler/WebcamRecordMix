import { useState, useEffect, useCallback, useRef } from 'react';
import { AudioMixer } from '@/lib/audio-mixer';
import { MediaRecorderManager, type RecordingOptions } from '@/lib/media-recorder-utils';

interface AudioRecorderState {
  isRecording: boolean;
  duration: number;
  audioLevel: number;
  microphoneLevel: number;
  musicLevel: number;
  error: string | null;
}

export function useAudioRecorder() {
  const [state, setState] = useState<AudioRecorderState>({
    isRecording: false,
    duration: 0,
    audioLevel: 0,
    microphoneLevel: 0,
    musicLevel: 0,
    error: null,
  });

  const audioMixer = useRef<AudioMixer | null>(null);
  const mediaRecorderManager = useRef<MediaRecorderManager | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const [microphoneGain, setMicrophoneGain] = useState(0.85);
  const [musicGain, setMusicGain] = useState(0.6);
  const [masterGain, setMasterGain] = useState(0.75);
  const [backgroundMusic, setBackgroundMusic] = useState<File | null>(null);

  const initializeAudioMixer = useCallback(async () => {
    try {
      if (!audioMixer.current) {
        audioMixer.current = new AudioMixer();
        await audioMixer.current.initialize();
      }
    } catch (error) {
      setState(prev => ({ ...prev, error: 'Failed to initialize audio mixer' }));
    }
  }, []);

  const connectMicrophone = useCallback(async (stream: MediaStream) => {
    if (!audioMixer.current) {
      await initializeAudioMixer();
    }
    
    if (audioMixer.current) {
      await audioMixer.current.connectMicrophone(stream);
      audioMixer.current.setMicrophoneGain(microphoneGain);
      audioMixer.current.setMasterGain(masterGain);
    }
  }, [microphoneGain, masterGain, initializeAudioMixer]);

  const loadBackgroundMusic = useCallback(async (file: File) => {
    if (!audioMixer.current) {
      await initializeAudioMixer();
    }
    
    if (audioMixer.current) {
      await audioMixer.current.loadBackgroundMusic(file);
      audioMixer.current.setMusicGain(musicGain);
      setBackgroundMusic(file);
    }
  }, [musicGain, initializeAudioMixer]);

  const startRecording = useCallback(async (
    videoStream: MediaStream,
    options: RecordingOptions
  ): Promise<void> => {
    try {
      if (!audioMixer.current) {
        throw new Error('Audio mixer not initialized');
      }

      const mixedAudioStream = audioMixer.current.getMixedStream();
      if (!mixedAudioStream) {
        throw new Error('Failed to get mixed audio stream');
      }

      // Start background music if available
      if (backgroundMusic) {
        audioMixer.current.startBackgroundMusic();
      }

      // Initialize media recorder
      mediaRecorderManager.current = new MediaRecorderManager();
      await mediaRecorderManager.current.createRecorder(
        videoStream,
        mixedAudioStream,
        options
      );

      mediaRecorderManager.current.startRecording();
      startTimeRef.current = Date.now();

      setState(prev => ({ ...prev, isRecording: true, duration: 0, error: null }));

      // Start duration timer
      timerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        setState(prev => ({ ...prev, duration: elapsed }));
      }, 1000);

      // Start audio level monitoring
      const updateAudioLevels = () => {
        if (audioMixer.current && state.isRecording) {
          const level = audioMixer.current.getAudioLevel();
          setState(prev => ({
            ...prev,
            audioLevel: level,
            microphoneLevel: level * microphoneGain,
            musicLevel: level * musicGain,
          }));
          animationFrameRef.current = requestAnimationFrame(updateAudioLevels);
        }
      };
      updateAudioLevels();

    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to start recording' 
      }));
    }
  }, [backgroundMusic, microphoneGain, musicGain, state.isRecording]);

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    try {
      if (!mediaRecorderManager.current) {
        throw new Error('No active recording');
      }

      const recordingBlob = await mediaRecorderManager.current.stopRecording();
      
      // Stop background music
      if (audioMixer.current) {
        audioMixer.current.stopBackgroundMusic();
      }

      // Clear timers
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }

      setState(prev => ({ 
        ...prev, 
        isRecording: false, 
        audioLevel: 0, 
        microphoneLevel: 0, 
        musicLevel: 0 
      }));

      return recordingBlob;
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to stop recording',
        isRecording: false,
      }));
      return null;
    }
  }, []);

  const updateMicrophoneGain = useCallback((value: number) => {
    setMicrophoneGain(value);
    if (audioMixer.current) {
      audioMixer.current.setMicrophoneGain(value);
    }
  }, []);

  const updateMusicGain = useCallback((value: number) => {
    setMusicGain(value);
    if (audioMixer.current) {
      audioMixer.current.setMusicGain(value);
    }
  }, []);

  const updateMasterGain = useCallback((value: number) => {
    setMasterGain(value);
    if (audioMixer.current) {
      audioMixer.current.setMasterGain(value);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioMixer.current) {
        audioMixer.current.dispose();
      }
    };
  }, []);

  return {
    ...state,
    microphoneGain,
    musicGain,
    masterGain,
    backgroundMusic,
    connectMicrophone,
    loadBackgroundMusic,
    startRecording,
    stopRecording,
    updateMicrophoneGain,
    updateMusicGain,
    updateMasterGain,
  };
}
