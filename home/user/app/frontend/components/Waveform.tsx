import * as React from 'react';
import { View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
    withDelay,
    withSequence,
    Easing,
} from 'react-native-reanimated';

interface WaveformProps {
    active: boolean;
    color?: string;
    barCount?: number;
}

function Bar({ active, color, index }: { active: boolean; color: string; index: number }) {
    const height = useSharedValue(8);

    React.useEffect(() => {
        if (active) {
            height.value = withDelay(
                index * 80,
                withRepeat(
                    withSequence(
                        withTiming(24 + Math.random() * 16, {
                            duration: 300 + Math.random() * 200,
                            easing: Easing.inOut(Easing.ease),
                        }),
                        withTiming(8, {
                            duration: 300 + Math.random() * 200,
                            easing: Easing.inOut(Easing.ease),
                        })
                    ),
                    -1,
                    true
                )
            );
        } else {
            height.value = withTiming(8, { duration: 300 });
        }
    }, [active, height, index]);

    const style = useAnimatedStyle(() => ({
        height: height.value,
        width: 4,
        borderRadius: 2,
        backgroundColor: color,
        marginHorizontal: 2,
    }));

    return <Animated.View style={style} />;
}

export function Waveform({ active, color = '#3b82f6', barCount = 7 }: WaveformProps) {
    return (
        <View className="h-10 flex-row items-center justify-center">
            {Array.from({ length: barCount }).map((_, i) => (
                <Bar key={i} active={active} color={color} index={i} />
            ))}
        </View>
    );
}
