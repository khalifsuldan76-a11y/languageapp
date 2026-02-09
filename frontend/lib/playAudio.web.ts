export async function playBase64Audio(base64: string, mimeType: string): Promise<void> {
    const isRawPCM = mimeType.includes('L16') || mimeType.includes('pcm');

    if (isRawPCM) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }

        const sampleRate = 24000;
        const audioCtx = new AudioContext({ sampleRate });
        const int16 = new Int16Array(bytes.buffer);
        const float32 = new Float32Array(int16.length);
        for (let i = 0; i < int16.length; i++) {
            float32[i] = int16[i] / 32768;
        }

        const buffer = audioCtx.createBuffer(1, float32.length, sampleRate);
        buffer.copyToChannel(float32, 0);
        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.start();

        return new Promise((resolve) => {
            source.onended = () => {
                audioCtx.close();
                resolve();
            };
        });
    }

    const audio = new Audio(`data:${mimeType};base64,${base64}`);
    return new Promise((resolve, reject) => {
        audio.onended = () => resolve();
        audio.onerror = (e) => reject(e);
        audio.play();
    });
}
