import { useRouter } from 'expo-router';
import {
    Globe,
    Mic,
    MessageSquare,
    Settings,
    ArrowRight,
} from 'lucide-react-native';
import * as React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const MODES = [
    {
        id: 'live',
        title: 'Live Translation',
        subtitle: 'Translate a speaking person in real-time',
        icon: Mic,
        color: '#3b82f6',
        route: '/live' as const,
    },
    {
        id: 'conversation',
        title: 'Conversation Mode',
        subtitle: 'Two-way translation between two people',
        icon: MessageSquare,
        color: '#10b981',
        route: '/conversation' as const,
    },
    {
        id: 'settings',
        title: 'Settings',
        subtitle: 'App preferences and language defaults',
        icon: Settings,
        color: '#8b5cf6',
        route: '/settings' as const,
    },
];

export default function HomeScreen() {
    const router = useRouter();

    return (
        <SafeAreaView className="flex-1 bg-background">
            <ScrollView className="flex-1 px-5 pt-6">
                <View className="mb-8 items-center">
                    <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-primary/20">
                        <Globe size={32} color="#3b82f6" />
                    </View>
                    <Text className="text-2xl font-bold text-foreground">
                        VoiceTranslate
                    </Text>
                    <Text className="mt-1 text-center text-sm text-muted-foreground">
                        Real-time voice translation{'\n'}English · Amharic · Somali · Oromo · Tigrinya · Arabic
                    </Text>
                </View>

                <View className="gap-4">
                    {MODES.map((mode) => {
                        const Icon = mode.icon;
                        return (
                            <TouchableOpacity
                                key={mode.id}
                                onPress={() => router.push(mode.route)}
                                activeOpacity={0.7}
                                className="flex-row items-center rounded-2xl border border-border bg-card p-5"
                            >
                                <View
                                    className="mr-4 h-12 w-12 items-center justify-center rounded-xl"
                                    style={{ backgroundColor: mode.color + '20' }}
                                >
                                    <Icon size={24} color={mode.color} />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-base font-semibold text-foreground">
                                        {mode.title}
                                    </Text>
                                    <Text className="mt-0.5 text-sm text-muted-foreground">
                                        {mode.subtitle}
                                    </Text>
                                </View>
                                <ArrowRight size={20} color="#8492a6" />
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <View className="mt-8 rounded-2xl border border-border bg-card/50 p-4">
                    <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        How it works
                    </Text>
                    <View className="flex-row items-center justify-between">
                        <View className="items-center">
                            <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                                <Text className="text-xs font-bold text-primary">ASR</Text>
                            </View>
                            <Text className="mt-1 text-xs text-muted-foreground">Speech</Text>
                        </View>
                        <ArrowRight size={16} color="#8492a6" />
                        <View className="items-center">
                            <View className="h-10 w-10 items-center justify-center rounded-full bg-accent/20">
                                <Text className="text-xs font-bold text-accent">MT</Text>
                            </View>
                            <Text className="mt-1 text-xs text-muted-foreground">Translate</Text>
                        </View>
                        <ArrowRight size={16} color="#8492a6" />
                        <View className="items-center">
                            <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                                <Text className="text-xs font-bold text-primary">TTS</Text>
                            </View>
                            <Text className="mt-1 text-xs text-muted-foreground">Voice</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
