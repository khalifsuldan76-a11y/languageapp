import { LanguagePicker } from '@/components/LanguagePicker';
import { Waveform } from '@/components/Waveform';
import type { Language } from '@/lib/languages';
import { LANGUAGE_FLAGS } from '@/lib/languages';
import { playBase64Audio } from '@/lib/playAudio';
import { translateVoice, type TranslateVoiceResult } from '@/lib/translation-api';
import { useRecorder } from '@/lib/useRecorder';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mic, Square, ArrowDownUp, Volume2, Loader } from 'lucide-react-native';
import * as React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Speaker = 'A' | 'B';

interface Message {
    id: string;
    speaker: Speaker;
    original: string;
    translated: string;
    sourceLang: string;
    targetLang: string;
    audio: string | null;
    audioMimeType: string;
}

export default function ConversationScreen() {
    const router = useRouter();
    const recorder = useRecorder();

    const handleBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.push('/');
        }
    };

    const [langA, setLangA] = React.useState<Language>('English');
    const [langB, setLangB] = React.useState<Language>('Amharic');
    const [activeSpeaker, setActiveSpeaker] = React.useState<Speaker>('A');
    const [isProcessing, setIsProcessing] = React.useState(false);
    const [isPlaying, setIsPlaying] = React.useState(false);
    const [messages, setMessages] = React.useState<Message[]>([]);
    const [error, setError] = React.useState<string | null>(null);

    const scrollRef = React.useRef<ScrollView>(null);

    const currentSource = activeSpeaker === 'A' ? langA : langB;
    const currentTarget = activeSpeaker === 'A' ? langB : langA;

    const handleToggleRecording = async () => {
        if (recorder.state.isRecording) {
            setIsProcessing(true);
            setError(null);
            try {
                const audioData = await recorder.stopRecording();
                if (!audioData) throw new Error('No audio recorded');

                const res = await translateVoice(
                    audioData.base64,
                    audioData.mimeType,
                    currentTarget,
                    currentSource
                );

                const msg: Message = {
                    id: Date.now().toString(),
                    speaker: activeSpeaker,
                    original: res.transcript,
                    translated: res.translatedText,
                    sourceLang: res.detectedLanguage,
                    targetLang: res.targetLanguage,
                    audio: res.audio,
                    audioMimeType: res.audioMimeType,
                };
                setMessages((prev) => [...prev, msg]);

                if (res.audio) {
                    setIsPlaying(true);
                    await playBase64Audio(res.audio, res.audioMimeType);
                    setIsPlaying(false);
                }

                setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Translation failed');
            } finally {
                setIsProcessing(false);
            }
        } else {
            setError(null);
            await recorder.startRecording();
        }
    };

    const handleReplay = async (msg: Message) => {
        if (msg.audio) {
            setIsPlaying(true);
            try {
                await playBase64Audio(msg.audio, msg.audioMimeType);
            } catch {
                // ignore
            }
            setIsPlaying(false);
        }
    };

    const swapLanguages = () => {
        setLangA(langB);
        setLangB(langA);
    };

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
                <Text className="text-lg font-bold text-foreground">Conversation</Text>
            </View>

            <View className="border-b border-border px-5 py-3">
                <View className="flex-row items-center gap-2">
                    <View className="flex-1">
                        <LanguagePicker
                            label="Your language"
                            value={langA}
                            onChange={setLangA}
                            excludeLanguage={langB}
                        />
                    </View>
                    <TouchableOpacity
                        onPress={swapLanguages}
                        className="mx-1 h-10 w-10 items-center justify-center rounded-full bg-card"
                    >
                        <ArrowDownUp size={18} color="#3b82f6" />
                    </TouchableOpacity>
                    <View className="flex-1">
                        <LanguagePicker
                            label="Their language"
                            value={langB}
                            onChange={setLangB}
                            excludeLanguage={langA}
                        />
                    </View>
                </View>
            </View>

            <ScrollView ref={scrollRef} className="flex-1 px-5 pt-3" contentContainerStyle={{ paddingBottom: 20 }}>
                {messages.length === 0 && !recorder.state.isRecording && !isProcessing && (
                    <View className="mt-16 items-center">
                        <Text className="text-center text-sm text-muted-foreground">
                            Select who is speaking and tap the mic button{'\n'}to start a conversation
                        </Text>
                    </View>
                )}

                {messages.map((msg) => {
                    const isA = msg.speaker === 'A';
                    return (
                        <View
                            key={msg.id}
                            className={`mb-3 max-w-[85%] ${isA ? 'self-start' : 'self-end'}`}
                        >
                            <View
                                className={`rounded-2xl p-3 ${isA
                                        ? 'rounded-tl-sm border border-primary/30 bg-primary/10'
                                        : 'rounded-tr-sm border border-accent/30 bg-accent/10'
                                    }`}
                            >
                                <Text className="mb-1 text-xs text-muted-foreground">
                                    {LANGUAGE_FLAGS[msg.sourceLang as Language] || ''} {msg.sourceLang}
                                </Text>
                                <Text className="text-sm text-foreground">{msg.original}</Text>
                                <View className="mt-2 border-t border-border/50 pt-2">
                                    <Text className={`mb-1 text-xs ${isA ? 'text-primary' : 'text-accent'}`}>
                                        {LANGUAGE_FLAGS[msg.targetLang as Language] || ''} {msg.targetLang}
                                    </Text>
                                    <Text className="text-sm font-medium text-foreground">
                                        {msg.translated}
                                    </Text>
                                </View>
                                {msg.audio && (
                                    <TouchableOpacity
                                        onPress={() => handleReplay(msg)}
                                        disabled={isPlaying}
                                        className="mt-2 flex-row items-center self-start rounded-md bg-card px-2 py-1"
                                    >
                                        <Volume2 size={14} color={isA ? '#3b82f6' : '#10b981'} />
                                        <Text
                                            className={`ml-1 text-xs ${isA ? 'text-primary' : 'text-accent'}`}
                                        >
                                            Play
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    );
                })}

                {(recorder.state.isRecording || isProcessing) && (
                    <View className="my-4 items-center">
                        <Waveform
                            active={recorder.state.isRecording}
                            color={activeSpeaker === 'A' ? '#3b82f6' : '#10b981'}
                        />
                        {recorder.state.isRecording && (
                            <Text className="mt-1 text-sm text-muted-foreground">
                                {formatDuration(recorder.state.durationMs)}
                            </Text>
                        )}
                        {isProcessing && (
                            <Text className="mt-1 text-sm text-muted-foreground">Translating...</Text>
                        )}
                    </View>
                )}

                {error && (
                    <View className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 p-3">
                        <Text className="text-sm text-destructive">{error}</Text>
                    </View>
                )}
            </ScrollView>

            <View className="border-t border-border bg-card px-5 pb-4 pt-3">
                <View className="mb-3 flex-row justify-center gap-4">
                    <TouchableOpacity
                        onPress={() => setActiveSpeaker('A')}
                        disabled={recorder.state.isRecording || isProcessing}
                        className={`flex-1 items-center rounded-xl py-2 ${activeSpeaker === 'A'
                                ? 'border border-primary bg-primary/20'
                                : 'border border-border bg-card'
                            }`}
                    >
                        <Text
                            className={`text-sm font-semibold ${activeSpeaker === 'A' ? 'text-primary' : 'text-muted-foreground'
                                }`}
                        >
                            {LANGUAGE_FLAGS[langA]} You
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveSpeaker('B')}
                        disabled={recorder.state.isRecording || isProcessing}
                        className={`flex-1 items-center rounded-xl py-2 ${activeSpeaker === 'B'
                                ? 'border border-accent bg-accent/20'
                                : 'border border-border bg-card'
                            }`}
                    >
                        <Text
                            className={`text-sm font-semibold ${activeSpeaker === 'B' ? 'text-accent' : 'text-muted-foreground'
                                }`}
                        >
                            {LANGUAGE_FLAGS[langB]} Them
                        </Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    onPress={handleToggleRecording}
                    disabled={isProcessing}
                    activeOpacity={0.7}
                    className={`h-16 flex-row items-center justify-center rounded-2xl ${recorder.state.isRecording
                            ? 'bg-destructive'
                            : activeSpeaker === 'A'
                                ? 'bg-primary'
                                : 'bg-accent'
                        }`}
                >
                    {isProcessing ? (
                        <ActivityIndicator color="#0f172a" />
                    ) : recorder.state.isRecording ? (
                        <>
                            <Square size={20} color="#0f172a" fill="#0f172a" />
                            <Text className="ml-2 text-base font-bold text-background">Stop</Text>
                        </>
                    ) : (
                        <>
                            <Mic size={22} color="#0f172a" />
                            <Text className="ml-2 text-base font-bold text-background">
                                Speak as {activeSpeaker === 'A' ? 'You' : 'Them'}
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
