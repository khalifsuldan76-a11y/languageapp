import * as React from 'react';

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

    const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = React.useRef<number>(0);
    const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
    const chunksRef = React.useRef<Blob[]>([]);

    const requestPermission = React.useCallback(async () => {
        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
            setHasPermission(true);
            return true;
        } catch {
            setHasPermission(false);
            return false;
        }
    }, []);

    React.useEffect(() => {
        requestPermission();
    }, [requestPermission]);

    const startRecording = React.useCallback(async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        chunksRef.current = [];
        mr.ondataavailable = (e) => {
            if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        mr.start();
        mediaRecorderRef.current = mr;

        startTimeRef.current = Date.now();
        setState({ isRecording: true, durationMs: 0 });
        intervalRef.current = setInterval(() => {
            setState((s) => ({
                ...s,
                durationMs: Date.now() - startTimeRef.current,
            }));
        }, 100);
    }, []);

    const stopRecording = React.useCallback(async () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setState({ isRecording: false, durationMs: 0 });

        const mr = mediaRecorderRef.current;
        if (!mr) return null;

        return new Promise<{ uri: string; base64: string; mimeType: string } | null>(
            (resolve) => {
                mr.onstop = async () => {
                    const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                    const buffer = await blob.arrayBuffer();
                    const base64 = btoa(
                        new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
                    );
                    resolve({ uri: URL.createObjectURL(blob), base64, mimeType: 'audio/webm' });
                };
                mr.stop();
                mr.stream.getTracks().forEach((t) => t.stop());
            }
        );
    }, []);

    return { state, startRecording, stopRecording, hasPermission, requestPermission };
}
