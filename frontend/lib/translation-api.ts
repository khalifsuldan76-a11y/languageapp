import { BACKEND_URL } from './api';
import type { Language } from './languages';

async function post<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
    const res = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        const msg = err.error || `Request failed (${res.status})`;
        throw new Error(msg);
    }
    return res.json();
}

export interface TranscribeResult {
    text: string;
    detectedLanguage: string;
    latencyMs: number;
}

export interface TranslateResult {
    sourceText: string;
    sourceLanguage: string;
    targetLanguage: string;
    translatedText: string;
    latencyMs: number;
}

export interface TTSResult {
    audio: string;
    mimeType: string;
    latencyMs: number;
}

export interface TranslateVoiceResult {
    transcript: string;
    detectedLanguage: string;
    translatedText: string;
    targetLanguage: string;
    audio: string | null;
    audioMimeType: string;
    timings: {
        asrMs: number;
        mtMs: number;
        ttsMs: number;
    };
    totalLatencyMs: number;
}

export function transcribeAudio(
    audioBase64: string,
    mimeType: string,
    sourceLanguage?: Language
): Promise<TranscribeResult> {
    return post('/api/transcribe', { audio: audioBase64, mimeType, sourceLanguage });
}

export function translateText(
    text: string,
    sourceLanguage: Language,
    targetLanguage: Language
): Promise<TranslateResult> {
    return post('/api/translate', { text, sourceLanguage, targetLanguage });
}

export function textToSpeech(text: string, language: Language): Promise<TTSResult> {
    return post('/api/tts', { text, language });
}

export function translateVoice(
    audioBase64: string,
    mimeType: string,
    targetLanguage: Language,
    sourceLanguage?: Language
): Promise<TranslateVoiceResult> {
    return post('/api/translate-voice', {
        audio: audioBase64,
        mimeType,
        sourceLanguage,
        targetLanguage,
    });
}

export interface TranscribeTranslateResult {
    text: string;
    detectedLanguage: string;
    translatedText: string;
    targetLanguage: string;
    latencyMs: number;
}

export function transcribeAndTranslate(
    audioBase64: string,
    mimeType: string,
    targetLanguage: Language,
    sourceLanguage?: Language,
    context?: string
): Promise<TranscribeTranslateResult> {
    return post('/api/transcribe-translate', {
        audio: audioBase64,
        mimeType,
        sourceLanguage,
        targetLanguage,
        context,
    });
}
