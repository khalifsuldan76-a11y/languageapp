import { LANGUAGES, LANGUAGE_FLAGS, LANGUAGE_NATIVE, type Language } from '@/lib/languages';
import { ChevronDown, X } from 'lucide-react-native';
import * as React from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface LanguagePickerProps {
    label: string;
    value: Language;
    onChange: (lang: Language) => void;
    excludeLanguage?: Language;
}

export function LanguagePicker({ label, value, onChange, excludeLanguage }: LanguagePickerProps) {
    const [open, setOpen] = React.useState(false);

    const filtered = LANGUAGES.filter((l) => l !== excludeLanguage);

    return (
        <>
            <TouchableOpacity
                onPress={() => setOpen(true)}
                activeOpacity={0.7}
                className="flex-row items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
            >
                <View>
                    <Text className="text-xs text-muted-foreground">{label}</Text>
                    <Text className="mt-0.5 text-base font-semibold text-foreground">
                        {LANGUAGE_FLAGS[value]} {value}
                    </Text>
                </View>
                <ChevronDown size={18} color="#8492a6" />
            </TouchableOpacity>

            <Modal visible={open} animationType="slide" transparent>
                <View className="flex-1 justify-end bg-black/50">
                    <SafeAreaView className="rounded-t-3xl bg-card">
                        <View className="flex-row items-center justify-between border-b border-border px-5 py-4">
                            <Text className="text-lg font-bold text-foreground">{label}</Text>
                            <TouchableOpacity onPress={() => setOpen(false)}>
                                <X size={22} color="#8492a6" />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={filtered}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onPress={() => {
                                        onChange(item);
                                        setOpen(false);
                                    }}
                                    className={`flex-row items-center px-5 py-4 ${item === value ? 'bg-primary/10' : ''
                                        }`}
                                >
                                    <Text className="mr-3 text-2xl">{LANGUAGE_FLAGS[item]}</Text>
                                    <View>
                                        <Text
                                            className={`text-base font-semibold ${item === value ? 'text-primary' : 'text-foreground'
                                                }`}
                                        >
                                            {item}
                                        </Text>
                                        <Text className="text-sm text-muted-foreground">
                                            {LANGUAGE_NATIVE[item]}
                                        </Text>
                                    </View>
                                    {item === value && (
                                        <View className="ml-auto h-3 w-3 rounded-full bg-primary" />
                                    )}
                                </TouchableOpacity>
                            )}
                            style={{ maxHeight: 400 }}
                        />
                    </SafeAreaView>
                </View>
            </Modal>
        </>
    );
}
