import { File, Paths } from 'expo-file-system';

export async function playBase64Audio(base64: string, _mimeType: string): Promise<void> {
    try {
        const file = new File(Paths.cache, `tts_${Date.now()}.wav`);
        const binaryStr = atob(base64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
            bytes[i] = binaryStr.charCodeAt(i);
        }
        file.write(bytes);

        const { AudioPlayer } = await import('expo-audio');
        const player = new AudioPlayer(file.uri, 1000, false);
        player.play();

        return new Promise((resolve) => {
            const checkInterval = setInterval(() => {
                if (!player.playing) {
                    clearInterval(checkInterval);
                    resolve();
                }
            }, 200);
            setTimeout(() => {
                clearInterval(checkInterval);
                resolve();
            }, 30000);
        });
    } catch (err) {
        console.error('Playback error:', err);
    }
}
