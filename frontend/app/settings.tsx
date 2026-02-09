import { BACKEND_URL } from '@/lib/api';
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Globe,
    Zap,
    User,
    Moon,
    Sun,
    MessageSquare,
    ChevronRight,
    Filter,
    AlertCircle
} from 'lucide-react-native';
import * as React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LANGUAGES, LANGUAGE_FLAGS } from '@/lib/languages';

export default function SettingsScreen() {
    const router = useRouter();
    const [isDarkMode, setIsDarkMode] = React.useState(true);

    const handleBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.push('/');
        }
    };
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
                <TouchableOpacity onPress={handleBack} className="mr-3 p-1">
                    <ArrowLeft size={22} color="#e2e8f0" />
                </TouchableOpacity>
                <Text className="text-lg font-bold text-foreground">Settings</Text>
            </View>

            <ScrollView className="flex-1 px-5 pt-4">
                {/* System & Account Section */}
                <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    System & Account
                </Text>
                <View className="mb-6 rounded-2xl border border-border bg-card">
                    <TouchableOpacity className="flex-row items-center justify-between border-b border-border px-4 py-3">
                        <View className="flex-row items-center">
                            <User size={18} color="#3b82f6" />
                            <Text className="ml-3 text-sm text-foreground">User Profile</Text>
                        </View>
                        <View className="flex-row items-center">
                            <Text className="mr-2 text-sm text-muted-foreground">Guest User</Text>
                            <ChevronRight size={16} color="#8492a6" />
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setIsDarkMode(!isDarkMode)}
                        className="flex-row items-center justify-between border-b border-border px-4 py-3"
                    >
                        <View className="flex-row items-center">
                            {isDarkMode ? <Moon size={18} color="#3b82f6" /> : <Sun size={18} color="#f59e0b" />}
                            <Text className="ml-3 text-sm text-foreground">Appearance</Text>
                        </View>
                        <View className="rounded-full bg-secondary px-3 py-1">
                            <Text className="text-xs font-medium text-foreground">{isDarkMode ? 'Dark Mode' : 'Light Mode'}</Text>
                        </View>
                    </TouchableOpacity>

                    <View className="flex-row items-center justify-between px-4 py-3">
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
                </View>

                {/* Feedback Dashboard Section */}
                <View className="mb-2 flex-row items-center justify-between">
                    <Text className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Feedback Dashboard
                    </Text>
                    <TouchableOpacity className="flex-row items-center">
                        <Text className="mr-1 text-[10px] font-bold text-primary">MANAGE</Text>
                        <ChevronRight size={10} color="#3b82f6" />
                    </TouchableOpacity>
                </View>
                <Text className="mb-3 text-[11px] text-muted-foreground">Review & manage translation corrections</Text>

                <View className="mb-6 rounded-2xl border border-border bg-card p-4">
                    <View className="mb-4 flex-row justify-between">
                        <View className="items-center">
                            <Text className="text-lg font-bold text-foreground">0</Text>
                            <Text className="text-[10px] text-muted-foreground">Total</Text>
                        </View>
                        <View className="items-center">
                            <Text className="text-lg font-bold text-primary">0</Text>
                            <Text className="text-[10px] text-muted-foreground">Pending</Text>
                        </View>
                        <View className="items-center">
                            <Text className="text-lg font-bold text-accent">0</Text>
                            <Text className="text-[10px] text-muted-foreground">Reviewed</Text>
                        </View>
                        <View className="items-center">
                            <Text className="text-lg font-bold text-emerald-500">0</Text>
                            <Text className="text-[10px] text-muted-foreground">Applied</Text>
                        </View>
                    </View>

                    <View className="mb-4 flex-row gap-2">
                        <TouchableOpacity className="flex-row items-center rounded-lg border border-border bg-secondary px-3 py-1.5">
                            <Filter size={12} color="#8492a6" />
                            <Text className="ml-1.5 text-xs text-foreground">All Status</Text>
                        </TouchableOpacity>
                        <TouchableOpacity className="flex-row items-center rounded-lg border border-border bg-secondary px-3 py-1.5">
                            <Globe size={12} color="#8492a6" />
                            <Text className="ml-1.5 text-xs text-foreground">All Languages</Text>
                        </TouchableOpacity>
                    </View>

                    <View className="rounded-xl bg-primary/5 p-3">
                        <View className="mb-1 flex-row items-center">
                            <AlertCircle size={14} color="#3b82f6" />
                            <Text className="ml-2 text-xs font-semibold text-foreground">Model Fine-tuning</Text>
                        </View>
                        <Text className="text-[11px] leading-4 text-muted-foreground">
                            0 corrections applied to training data. Next retraining scheduled when 100+ corrections collected.
                        </Text>
                    </View>

                    <View className="mt-4 items-center py-4">
                        <MessageSquare size={24} color="#1e293b" />
                        <Text className="mt-2 text-sm text-muted-foreground">No feedback found</Text>
                    </View>
                </View>

                <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Supported Languages
                </Text>
                <View className="mb-6 rounded-2xl border border-border bg-card p-4">
                    <View className="flex-row flex-wrap gap-2">
                        {LANGUAGES.map((lang) => (
                            <View key={lang} className="flex-row items-center rounded-lg bg-primary/10 px-3 py-1.5">
                                <Text className="mr-1.5 text-base">{LANGUAGE_FLAGS[lang]}</Text>
                                <Text className="text-sm font-medium text-primary">{lang}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Translation Pipeline
                </Text>
                <View className="mb-8 rounded-2xl border border-border bg-card p-4">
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
            </ScrollView>
        </SafeAreaView>
    );
}
