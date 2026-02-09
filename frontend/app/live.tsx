import { LanguagePicker } from '@/components/LanguagePicker';
import { Waveform } from '@/components/Waveform';
import type { Language } from '@/lib/languages';
import { playBase64Audio } from '@/lib/playAudio';
import {
    transcribeAndTranslate,
    textToSpeech,
    type TranscribeTranslateResult,
} from '@/lib/translation-api';
import { useRecorder } from '@/lib/useRecorder';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mic, Square, Volume2, Loader } from 'lucide-react-native';
import * as React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface CaptionLine {
    id: string;
    original: string;
    translated: string;
    detectedLanguage: string;
    latencyMs: number;
}

const CHUNK_INTERVAL_MS = 10000;

export default function LiveTranslationScreen() {
    const router = useRouter();
    const recorder = useRecorder();

    const handleBack = () => {
        if (router.canGoBack()) router.back();
        else router.push('/');
    };

    const [sourceLanguage, setSourceLanguage] = React.useState<Language>('English');
    const [targetLanguage, setTargetLanguage] = React.useState<Language>('Amharic');
    const [isListening, setIsListening] = React.useState(false);
    const [isProcessing, setIsProcessing] = React.useState(false);
    const [isPlayingTTS, setIsPlayingTTS] = React.useState(false);
    const [captions, setCaptions] = React.useState<CaptionLine[]>([]);
    const [error, setError] = React.useState<string | null>(null);

    const isListeningRef = React.useRef(false);
    const chunkTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const scrollRef = React.useRef<ScrollView>(null);
    const captionsRef = React.useRef<CaptionLine[]>([]);
    const retryCountRef = React.useRef(0);

    React.useEffect(() => {
        captionsRef.current = captions;
    }, [captions]);

    const processChunk = React.useCallback(async () => {
        if (!isListeningRef.current) return;

        try {
            const audioData = await recorder.stopRecording();

            if (!isListeningRef.current) return;

            await recorder.startRecording();

            if (chunkTimerRef.current) clearTimeout(chunkTimerRef.current);
            chunkTimerRef.current = setTimeout(processChunk, CHUNK_INTERVAL_MS);

            if (!audioData) return;

            setIsProcessing(true);

            const lastLines = captionsRef.current.slice(-3);
            const context = lastLines.map((l) => l.original).join(' ');

            const res: TranscribeTranslateResult = await transcribeAndTranslate(
                audioData.base64,
                audioData.mimeType,
                targetLanguage,
                sourceLanguage,
                context || undefined
            );

            retryCountRef.current = 0;
            setError(null);

            if (res.text && res.text.trim()) {
                const line: CaptionLine = {
                    id: Date.now().toString(),
                    original: res.text,
                    translated: res.translatedText,
                    detectedLanguage: res.detectedLanguage,
                    latencyMs: res.latencyMs,
                };
                setCaptions((prev) => [...prev, line]);
                setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
            }
        } catch (err: any) {
            console.error('Chunk processing error:', err);
            const msg = err?.message || 'Request failed';
            if (msg.includes('rate limit') || msg.includes('429') || msg.includes('quota')) {
                retryCountRef.current += 1;
                const backoffMs = Math.min(retryCountRef.current * 15000, 60000);
                setError(`Rate limit hit. Retrying in ${Math.round(backoffMs / 1000)}s...`);
                if (isListeningRef.current) {
                    if (chunkTimerRef.current) clearTimeout(chunkTimerRef.current);
                    chunkTimerRef.current = setTimeout(processChunk, backoffMs);
                }
            } else {
                setError(msg);
            }
        } finally {
            setIsProcessing(false);
        }
    }, [recorder, sourceLanguage, targetLanguage]);

    const startListening = React.useCallback(async () => {
        setError(null);
        setCaptions([]);
        isListeningRef.current = true;
        setIsListening(true);

        try {
            await recorder.startRecording();
            chunkTimerRef.current = setTimeout(processChunk, CHUNK_INTERVAL_MS);
        } catch (err) {
            isListeningRef.current = false;
            setIsListening(false);
            setError(err instanceof Error ? err.message : 'Failed to start recording');
        }
    }, [recorder, processChunk]);

    const stopListening = React.useCallback(async () => {
        isListeningRef.current = false;
        setIsListening(false);
        if (chunkTimerRef.current) {
            clearTimeout(chunkTimerRef.current);
            chunkTimerRef.current = null;
        }

        try {
            const audioData = await recorder.stopRecording();

            if (audioData) {
                setIsProcessing(true);
                const lastLines = captionsRef.current.slice(-3);
                const context = lastLines.map((l) => l.original).join(' ');

                const res = await transcribeAndTranslate(
                    audioData.base64,
                    audioData.mimeType,
                    targetLanguage,
                    sourceLanguage,
                    context || undefined
                );

                if (res.text && res.text.trim()) {
                    setCaptions((prev) => [
                        ...prev,
                        {
                            id: Date.now().toString(),
                            original: res.text,
                            translated: res.translatedText,
                            detectedLanguage: res.detectedLanguage,
                            latencyMs: res.latencyMs,
                        },
                    ]);
                    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
                }
                setIsProcessing(false);
            }
        } catch {
            setIsProcessing(false);
        }
    }, [recorder, sourceLanguage, targetLanguage]);

    const handleToggle = () => {
        if (isListening) stopListening();
        else startListening();
    };

    const handlePlayAll = async () => {
        const fullTranslation = captions.map((c) => c.translated).join('. ');
        if (!fullTranslation.trim()) return;

        setIsPlayingTTS(true);
        try {
            const tts = await textToSpeech(fullTranslation, targetLanguage);
            if (tts.audio) {
                await playBase64Audio(tts.audio, tts.mimeType);
            }
        } catch (err) {
            console.error('TTS error:', err);
        }
        setIsPlayingTTS(false);
    };

    React.useEffect(() => {
        return () => {
            isListeningRef.current = false;
            if (chunkTimerRef.current) clearTimeout(chunkTimerRef.current);
        };
    }, []);

    const formatDuration = (ms: number) => {
        const s = Math.floor(ms / 1000);
        const m = Math.floor(s / 60);
        return `${m}:${(s % 60).toString().padStart(2, '0')}`;
    };

    return (
        <SafeAreaView className="flex-1 bg-background">
            <View className="flex-row items-center border-b border-border px-4 py-3">
                <TouchableOpacity onPress={handleBack} className="mr-3 p-1">
                    <ArrowLeft size={22} color="#e2e8f0" />
                </TouchableOpacity>
                <Text className="text-lg font-bold text-foreground">Live Translation</Text>
                {isListening && (
                    <View className="ml-auto flex-row items-center">
                        <View className="mr-2 h-2 w-2 rounded-full bg-destructive" />
                        <Text className="text-xs text-destructive">LIVE</Text>
                    </View>
                )}
            </View>

            <View className="border-b border-border px-5 py-3">
                <View className="gap-3">
                    <LanguagePicker
                        label="Person is speaking"
                        value={sourceLanguage}
                        onChange={setSourceLanguage}
                        excludeLanguage={targetLanguage}
                    />
                    <LanguagePicker
                        label="Translate to"
                        value={targetLanguage}
                        onChange={setTargetLanguage}
                        excludeLanguage={sourceLanguage}
                    />
                </View>
            </View>

            <ScrollView
                ref={scrollRef}
                className="flex-1 px-5 pt-3"
                contentContainerStyle={{ paddingBottom: 20 }}
            >
                {captions.length === 0 && !isListening && (
                    <View className="mt-16 items-center px-6">
                        <Mic size={40} color="#3b82f6" />
                        <Text className="mt-4 text-center text-base font-medium text-foreground">
                            Real-Time Translation
                        </Text>
                        <Text className="mt-2 text-center text-sm text-muted-foreground">
                            Tap the mic button to start listening. Captions will appear here in
                            real-time as the speaker talks. No need to stop — just let it run!
                        </Text>
                    </View>
                )}

                {captions.map((line, idx) => (
                    <View key={line.id} className="mb-3">
                        <View className="rounded-xl border border-border bg-card p-3">
                            <Text className="text-xs text-muted-foreground">
                                {line.detectedLanguage} • #{idx + 1}
                            </Text>
                            <Text className="mt-1 text-sm text-foreground">{line.original}</Text>
                        </View>
                        <View className="mt-1 rounded-xl border border-primary/30 bg-primary/10 p-3">
                            <Text className="text-xs text-primary">{targetLanguage}</Text>
                            <Text className="mt-1 text-sm font-medium text-foreground">
                                {line.translated}
                            </Text>
                        </View>
                        <Text className="mt-1 text-right text-[10px] text-muted-foreground">
                            {line.latencyMs}ms
                        </Text>
                    </View>
                ))}

                {isListening && (
                    <View className="my-4 items-center">
                        <Waveform active color="#3b82f6" />
                        {isProcessing && (
                            <Text className="mt-2 text-xs text-primary">Processing chunk...</Text>
                        )}
                        <Text className="mt-1 text-sm text-muted-foreground">
                            Listening... {formatDuration(recorder.state.durationMs)}
                        </Text>
                    </View>
                )}

                {error && (
                    <View className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
                        <Text className="text-sm text-destructive">{error}</Text>
                    </View>
                )}
            </ScrollView>

            <View className="border-t border-border bg-card px-5 pb-4 pt-3">
                {captions.length > 0 && !isListening && (
                    <TouchableOpacity
                        onPress={handlePlayAll}
                        disabled={isPlayingTTS}
                        className="mb-3 flex-row items-center justify-center rounded-xl bg-primary/20 py-3"
                    >
                        {isPlayingTTS ? (
                            <Loader size={18} color="#3b82f6" />
                        ) : (
                            <Volume2 size={18} color="#3b82f6" />
                        )}
                        <Text className="ml-2 text-sm font-semibold text-primary">
                            {isPlayingTTS ? 'Playing...' : 'Play Full Translation'}
                        </Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    onPress={handleToggle}
                    disabled={isProcessing && !isListening}
                    activeOpacity={0.7}
                    className={`h-16 flex-row items-center justify-center rounded-2xl ${isListening ? 'bg-destructive' : 'bg-primary'
                        }`}
                >
                    {isListening ? (
                        <>
                            <Square size={20} color="#0f172a" fill="#0f172a" />
                            <Text className="ml-2 text-base font-bold text-background">
                                Stop Listening
                            </Text>
                        </>
                    ) : (
                        <>
                            <Mic size={22} color="#0f172a" />
                            <Text className="ml-2 text-base font-bold text-background">
                                Start Listening
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
