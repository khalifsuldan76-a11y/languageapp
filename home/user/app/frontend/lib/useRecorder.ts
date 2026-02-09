import { AudioModule, RecordingPresets, setAudioModeAsync } from 'expo-audio';
import { File } from 'expo-file-system';
import * as React from 'react';
import { Platform } from 'react-native';

async function fileToBase64(uri: string): Promise<string> {
    try {
        const file = new File(uri);
        if (file.exists) {
            const b64 = await file.base64();
            if (b64) return b64;
        }
    } catch { }

    const response = await fetch(uri);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const dataUrl = reader.result as string;
            const base64 = dataUrl.split(',')[1];
            if (base64) resolve(base64);
            else reject(new Error('Failed to convert audio to base64'));
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

interface RecorderState {
    isRecording: boolean;
    durationMs: number;
}

interface UseRecorderReturn {
    state: RecorderState;
    startRecording: () => Promise<void>;
    stopRecording: () => Promise<{ uri: string; base64: string; mimeType: string } | null>;
    hasPermission: boolean;
    requestPermission: () => Promise<boolean>;
}

export function useRecorder(): UseRecorderReturn {
    const [state, setState] = React.useState<RecorderState>({
        isRecording: false,
        durationMs: 0,
    });
    const [hasPermission, setHasPermission] = React.useState(false);

    const recorderRef = React.useRef<any>(null);
    const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = React.useRef<number>(0);

    const requestPermission = React.useCallback(async () => {
        try {
            const status = await AudioModule.requestRecordingPermissionsAsync();
            if (status.granted) {
                await setAudioModeAsync({
                    allowsRecording: true,
                    playsInSilentMode: true,
                    interruptionMode: 'doNotMix',
                });
            }
            setHasPermission(status.granted);
            return status.granted;
        } catch {
            setHasPermission(false);
            return false;
        }
    }, []);

    React.useEffect(() => {
        requestPermission();
    }, [requestPermission]);

    const startRecording = React.useCallback(async () => {
        if (!hasPermission) {
            const granted = await requestPermission();
            if (!granted) return;
        }

        await setAudioModeAsync({
            allowsRecording: true,
            playsInSilentMode: true,
            interruptionMode: 'doNotMix',
        });

        const recording = new AudioModule.AudioRecorder(RecordingPresets.HIGH_QUALITY);
        await recording.prepareToRecordAsync();
        recording.record();
        recorderRef.current = recording;

        startTimeRef.current = Date.now();
        setState({ isRecording: true, durationMs: 0 });
        intervalRef.current = setInterval(() => {
            setState((s) => ({
                ...s,
                durationMs: Date.now() - startTimeRef.current,
            }));
        }, 100);
    }, [hasPermission, requestPermission]);

    const stopRecording = React.useCallback(async () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setState({ isRecording: false, durationMs: 0 });

        try {
            const recorder = recorderRef.current;
            if (!recorder) return null;
            recorderRef.current = null;
            await recorder.stop();

            const uri = recorder.uri;
            if (!uri) return null;

            const base64 = await fileToBase64(uri);
            const mimeType = Platform.OS === 'web' ? 'audio/webm' : 'audio/mp4';
            return { uri, base64, mimeType };
        } catch (err) {
            console.error('Stop recording error:', err);
            throw err;
        }
    }, []);

    return { state, startRecording, stopRecording, hasPermission, requestPermission };
}
