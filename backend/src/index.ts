import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { GoogleGenAI } from '@google/genai';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

const GEMINI_API_KEY = 'AIzaSyD-MFhaLvZgpOpksB-Xdy-akoHHfp-INS4';
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

const SUPPORTED_LANGUAGES = [
    'English',
    'Amharic',
    'Somali',
    'Oromo',
    'Tigrinya',
    'Arabic',
] as const;

type Language = (typeof SUPPORTED_LANGUAGES)[number];

const languageSchema = z.enum(SUPPORTED_LANGUAGES);

const app = new Hono();

app.use(
    '*',
    cors({
        credentials: true,
        origin: (origin) => origin || '*',
    })
);

app.get('/', (c) => {
    return c.json({
        name: 'Voice Translation API',
        version: '1.0.0',
        endpoints: [
            'POST /api/transcribe',
            'POST /api/translate',
            'POST /api/tts',
            'POST /api/translate-voice',
            'GET /api/languages',
            'GET /api/health',
        ],
    });
});

app.get('/api/health', (c) => {
    return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/languages', (c) => {
    return c.json({
        languages: SUPPORTED_LANGUAGES.map((lang) => ({
            name: lang,
            code: lang.toLowerCase(),
        })),
    });
});

app.post(
    '/api/transcribe',
    zValidator(
        'json',
        z.object({
            audio: z.string(),
            mimeType: z.string().default('audio/mp4'),
            sourceLanguage: languageSchema.optional(),
        })
    ),
    async (c) => {
        const { audio, mimeType, sourceLanguage } = c.req.valid('json');
        const start = Date.now();

        try {
            const langHint = sourceLanguage
                ? `The audio is in ${sourceLanguage}.`
                : 'Auto-detect the language.';

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [
                    {
                        parts: [
                            { inlineData: { mimeType, data: audio } },
                            {
                                text: `Transcribe this audio accurately. ${langHint} Return ONLY a JSON object with these fields: {"text": "the transcription", "detectedLanguage": "language name"}. No markdown, no code blocks.`,
                            },
                        ],
                    },
                ],
            });

            const raw = response.text?.trim() || '{}';
            const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            const result = JSON.parse(cleaned);

            return c.json({
                ...result,
                latencyMs: Date.now() - start,
            });
        } catch (error: unknown) {
            const message =
                error instanceof Error ? error.message : 'Transcription failed';
            return c.json({ error: message }, 500);
        }
    }
);

app.post(
    '/api/translate',
    zValidator(
        'json',
        z.object({
            text: z.string(),
            sourceLanguage: languageSchema,
            targetLanguage: languageSchema,
        })
    ),
    async (c) => {
        const { text, sourceLanguage, targetLanguage } = c.req.valid('json');
        const start = Date.now();

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [
                    {
                        parts: [
                            {
                                text: `Translate the following ${sourceLanguage} text to ${targetLanguage}. Return ONLY a JSON object: {"translatedText": "the translation"}. No markdown, no code blocks.\n\nText: ${text}`,
                            },
                        ],
                    },
                ],
            });

            const raw = response.text?.trim() || '{}';
            const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            const result = JSON.parse(cleaned);

            return c.json({
                sourceText: text,
                sourceLanguage,
                targetLanguage,
                ...result,
                latencyMs: Date.now() - start,
            });
        } catch (error: unknown) {
            const message =
                error instanceof Error ? error.message : 'Translation failed';
            return c.json({ error: message }, 500);
        }
    }
);

app.post(
    '/api/tts',
    zValidator(
        'json',
        z.object({
            text: z.string(),
            language: languageSchema,
        })
    ),
    async (c) => {
        const { text, language } = c.req.valid('json');
        const start = Date.now();

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-preview-tts',
                contents: [{ parts: [{ text: `Say this in ${language}: ${text}` }] }],
                config: {
                    responseModalities: ['audio'],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: 'Kore' },
                        },
                    },
                },
            });

            const candidate = response.candidates?.[0];
            const audioPart = candidate?.content?.parts?.[0];

            if (audioPart && 'inlineData' in audioPart && audioPart.inlineData) {
                return c.json({
                    audio: audioPart.inlineData.data,
                    mimeType: audioPart.inlineData.mimeType || 'audio/L16;rate=24000',
                    latencyMs: Date.now() - start,
                });
            }

            return c.json({ error: 'No audio generated' }, 500);
        } catch (error: unknown) {
            const message =
                error instanceof Error ? error.message : 'TTS failed';
            return c.json({ error: message }, 500);
        }
    }
);

app.post(
    '/api/transcribe-translate',
    zValidator(
        'json',
        z.object({
            audio: z.string(),
            mimeType: z.string().default('audio/mp4'),
            sourceLanguage: languageSchema.optional(),
            targetLanguage: languageSchema,
            context: z.string().optional(),
        })
    ),
    async (c) => {
        const { audio, mimeType, sourceLanguage, targetLanguage, context } =
            c.req.valid('json');
        const start = Date.now();

        try {
            const langHint = sourceLanguage
                ? `The audio is in ${sourceLanguage}.`
                : 'Auto-detect the language.';

            const contextHint = context
                ? `\nPrevious context for continuity: "${context}"`
                : '';

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [
                    {
                        parts: [
                            { inlineData: { mimeType, data: audio } },
                            {
                                text: `Transcribe this audio accurately, then translate the transcription to ${targetLanguage}. ${langHint}${contextHint}\nReturn ONLY a JSON object: {"text": "original transcription", "detectedLanguage": "language name", "translatedText": "the translation"}. No markdown, no code blocks. If the audio is silent or unintelligible, return {"text": "", "detectedLanguage": "${sourceLanguage || 'unknown'}", "translatedText": ""}.`,
                            },
                        ],
                    },
                ],
            });

            const raw = response.text?.trim() || '{}';
            const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            const result = JSON.parse(cleaned);

            return c.json({
                text: result.text || '',
                detectedLanguage:
                    result.detectedLanguage || sourceLanguage || 'unknown',
                translatedText: result.translatedText || '',
                targetLanguage,
                latencyMs: Date.now() - start,
            });
        } catch (error: unknown) {
            console.error('transcribe-translate error:', error);
            const isRateLimit =
                error instanceof Error && error.message.includes('429');
            const message =
                error instanceof Error ? error.message : 'Transcription/translation failed';
            return c.json(
                {
                    error: isRateLimit
                        ? 'API rate limit reached. Please wait a moment and try again.'
                        : message,
                    code: isRateLimit ? 429 : 500,
                },
                isRateLimit ? 429 : 500
            );
        }
    }
);

app.post(
    '/api/translate-voice',
    zValidator(
        'json',
        z.object({
            audio: z.string(),
            mimeType: z.string().default('audio/mp4'),
            sourceLanguage: languageSchema.optional(),
            targetLanguage: languageSchema,
        })
    ),
    async (c) => {
        const { audio, mimeType, sourceLanguage, targetLanguage } =
            c.req.valid('json');
        const start = Date.now();
        const timings: Record<string, number> = {};

        try {
            const langHint = sourceLanguage
                ? `The audio is in ${sourceLanguage}.`
                : 'Auto-detect the language.';

            let asrStart = Date.now();
            const transcribeRes = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [
                    {
                        parts: [
                            { inlineData: { mimeType, data: audio } },
                            {
                                text: `Transcribe this audio accurately. ${langHint} Return ONLY a JSON object: {"text": "transcription", "detectedLanguage": "language name"}. No markdown, no code blocks.`,
                            },
                        ],
                    },
                ],
            });
            timings.asrMs = Date.now() - asrStart;

            const rawTranscript = transcribeRes.text?.trim() || '{}';
            const cleanedTranscript = rawTranscript
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '');
            const transcript = JSON.parse(cleanedTranscript);
            const detectedLang =
                (transcript.detectedLanguage as Language) ||
                sourceLanguage ||
                'English';

            let mtStart = Date.now();
            const translateRes = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [
                    {
                        parts: [
                            {
                                text: `Translate the following ${detectedLang} text to ${targetLanguage}. Return ONLY a JSON object: {"translatedText": "the translation"}. No markdown, no code blocks.\n\nText: ${transcript.text}`,
                            },
                        ],
                    },
                ],
            });
            timings.mtMs = Date.now() - mtStart;

            const rawTranslation = translateRes.text?.trim() || '{}';
            const cleanedTranslation = rawTranslation
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '');
            const translation = JSON.parse(cleanedTranslation);

            let ttsStart = Date.now();
            const ttsRes = await ai.models.generateContent({
                model: 'gemini-2.5-flash-preview-tts',
                contents: [
                    {
                        parts: [
                            {
                                text: `Say this in ${targetLanguage}: ${translation.translatedText}`,
                            },
                        ],
                    },
                ],
                config: {
                    responseModalities: ['audio'],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: 'Kore' },
                        },
                    },
                },
            });
            timings.ttsMs = Date.now() - ttsStart;

            const candidate = ttsRes.candidates?.[0];
            const audioPart = candidate?.content?.parts?.[0];
            let audioData = null;
            let audioMimeType = 'audio/L16;rate=24000';

            if (audioPart && 'inlineData' in audioPart && audioPart.inlineData) {
                audioData = audioPart.inlineData.data;
                audioMimeType =
                    audioPart.inlineData.mimeType || 'audio/L16;rate=24000';
            }

            return c.json({
                transcript: transcript.text,
                detectedLanguage: detectedLang,
                translatedText: translation.translatedText,
                targetLanguage,
                audio: audioData,
                audioMimeType,
                timings,
                totalLatencyMs: Date.now() - start,
            });
        } catch (error: unknown) {
            console.error('translate-voice error:', error);
            const message =
                error instanceof Error ? error.message : 'Translation pipeline failed';
            return c.json({ error: message }, 500);
        }
    }
);

export default {
    fetch: app.fetch,
    port: 3002,
};
