"use client";

import { useState } from 'react';
import { FiMic } from 'react-icons/fi';

interface MicButtonProps {
    onVoiceCapture: (audioBase64: string) => void;
}

export default function MicButton({ onVoiceCapture }: MicButtonProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            const audioChunks: BlobPart[] = [];

            recorder.ondataavailable = (event) => {
                audioChunks.push(event.data);
            };

            recorder.onstop = () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = () => {
                    const base64Audio = reader.result as string;
                    onVoiceCapture(base64Audio);
                };
                stream.getTracks().forEach(track => track.stop());
            };

            recorder.start();
            setMediaRecorder(recorder);
            setIsRecording(true);
        } catch (error) {
            console.error("Error accessing microphone:", error);
            alert("Could not access microphone. Please check permissions.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorder && isRecording) {
            mediaRecorder.stop();
            setIsRecording(false);
        }
    };

    return (
        <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-1.5 rounded-lg transition ${
                isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'hover:bg-gray-200 text-gray-600'
            }`}
            title={isRecording ? 'Stop recording' : 'Start voice input'}
        >
            <FiMic size={18} />
        </button>
    );
}
