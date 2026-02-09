import { BACKEND_URL } from '@/lib/api';
import { useRouter } from 'expo-router';
import { ArrowLeft, Globe, Zap, Info, ExternalLink } from 'lucide-react-native';
import * as React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
    const router = useRouter();
    const [healthStatus, setHealthStatus] = React.useState<string>('checking...');

    React.useEffect(() => {
        fetch(`${BACKEND_URL}/api/health`, {
            headers: { 'ngrok-skip-browser-warning': 'true' },
        })
            .then((r) => r.json())
            .then((d) => setHealthStatus(d.status === 'ok' ? 'Connected' : 'Error'))
            .catch(() => setHealthStatus('Disconnected'));
    }, []);

    return (
        <SafeAreaView className="flex-1 bg-background">
            <View className="flex-row items-center border-b border-border px-4 py-3">
                <TouchableOpacity onPress={() => router.back()} className="mr-3 p-1">
                    <ArrowLeft size={22} color="#e2e8f0" />
                </TouchableOpacity>
                <Text className="text-lg font-bold text-foreground">Settings</Text>
            </View>

            <ScrollView className="flex-1 px-5 pt-4">
                <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    System
                </Text>

                <View className="mb-6 rounded-2xl border border-border bg-card">
                    <View className="flex-row items-center justify-between border-b border-border px-4 py-3">
                        <View className="flex-row items-center">
                            <Zap size={18} color="#3b82f6" />
                            <Text className="ml-3 text-sm text-foreground">API Status</Text>
                        </View>
                        <View className="flex-row items-center">
                            <View
                                className={`mr-2 h-2 w-2 rounded-full ${healthStatus === 'Connected' ? 'bg-accent' : 'bg-destructive'
                                    }`}
                            />
                            <Text className="text-sm text-muted-foreground">{healthStatus}</Text>
                        </View>
                    </View>
                    <View className="flex-row items-center justify-between px-4 py-3">
                        <View className="flex-row items-center">
                            <Globe size={18} color="#3b82f6" />
                            <Text className="ml-3 text-sm text-foreground">Server URL</Text>
                        </View>
                        <Text className="max-w-[180px] text-xs text-muted-foreground" numberOfLines={1}>
                            {BACKEND_URL}
                        </Text>
                    </View>
                </View>

                <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Supported Languages
                </Text>
                <View className="mb-6 rounded-2xl border border-border bg-card p-4">
                    <View className="flex-row flex-wrap gap-2">
                        {['English', 'Amharic', 'Somali', 'Oromo', 'Tigrinya', 'Arabic'].map((lang) => (
                            <View key={lang} className="rounded-lg bg-primary/10 px-3 py-1.5">
                                <Text className="text-sm text-primary">{lang}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Translation Pipeline
                </Text>
                <View className="mb-6 rounded-2xl border border-border bg-card p-4">
                    <View className="gap-3">
                        <View className="flex-row items-start">
                            <View className="mr-3 mt-0.5 h-6 w-6 items-center justify-center rounded-full bg-primary/20">
                                <Text className="text-xs font-bold text-primary">1</Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-foreground">
                                    ASR (Speech-to-Text)
                                </Text>
                                <Text className="text-xs text-muted-foreground">
                                    Gemini 2.5 Flash multimodal
                                </Text>
                            </View>
                        </View>
                        <View className="flex-row items-start">
                            <View className="mr-3 mt-0.5 h-6 w-6 items-center justify-center rounded-full bg-accent/20">
                                <Text className="text-xs font-bold text-accent">2</Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-foreground">
                                    MT (Machine Translation)
                                </Text>
                                <Text className="text-xs text-muted-foreground">
                                    Gemini 2.5 Flash text generation
                                </Text>
                            </View>
                        </View>
                        <View className="flex-row items-start">
                            <View className="mr-3 mt-0.5 h-6 w-6 items-center justify-center rounded-full bg-primary/20">
                                <Text className="text-xs font-bold text-primary">3</Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-foreground">
                                    TTS (Text-to-Speech)
                                </Text>
                                <Text className="text-xs text-muted-foreground">
                                    Gemini 2.5 Flash TTS
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    About
                </Text>
                <View className="mb-8 rounded-2xl border border-border bg-card p-4">
                    <View className="flex-row items-center">
                        <Info size={18} color="#8492a6" />
                        <Text className="ml-3 text-sm text-muted-foreground">
                            VoiceTranslate v1.0.0
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
