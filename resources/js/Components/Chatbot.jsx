import { useState, useRef, useEffect, useId } from 'react';
import { ChatBubbleLeftRightIcon, XMarkIcon, PaperAirplaneIcon, SparklesIcon } from '@heroicons/react/24/outline';
import Button from '@/Components/UI/Button';
import { fieldBase, fieldBorder } from '@/Components/UI/Input';

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const chatWindowId = useId();
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: 'Halo! Saya Andi, tour guide berpengalaman di Bandung. Ada yang bisa saya bantu untuk perjalanan Anda? 🗺️',
            sender: 'bot',
            timestamp: new Date()
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Call Chutes AI API via Laravel backend
    const getBotResponse = async (userMessage, conversationHistory) => {
        try {
            // Create timeout promise (5 seconds)
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('timeout')), 60000)
            );

            // Create fetch promise
            const fetchPromise = fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    message: userMessage,
                    conversation_history: conversationHistory
                })
            });

            // Race between timeout and fetch
            const response = await Promise.race([fetchPromise, timeoutPromise]);

            const data = await response.json();

            // Handle rate limiting
            if (response.status === 429) {
                return `⏳ ${data.message}\n\nAnda sudah mengirim terlalu banyak pesan. Silakan tunggu sebentar.`;
            }

            if (data.success) {
                return data.message;
            } else if (response.status === 503 && data.message) {
                // Chatbot unavailable or misconfigured: the server message is already user-facing.
                return `${data.message} 🙏`;
            } else {
                return 'Maaf, saya mengalami kesulitan memproses pesan Anda. Silakan coba lagi. 😔';
            }
        } catch (error) {
            if (error.message === 'timeout') {
                return 'Koneksi timeout. Server sedang sibuk, coba kirim ulang pesan Anda. ⏱️';
            }
            console.error('Chat API Error:', error);
            return 'Koneksi ke server gagal. Pastikan Anda terhubung ke internet dan coba lagi. 🔌';
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!inputMessage.trim()) return;

        // Add user message
        const userMessage = {
            id: messages.length + 1,
            text: inputMessage,
            sender: 'user',
            timestamp: new Date()
        };

        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInputMessage('');
        setIsTyping(true);

        // Prepare conversation history for context
        const conversationHistory = messages.map(msg => ({
            sender: msg.sender,
            text: msg.text
        }));

        // Call AI API
        try {
            const botResponseText = await getBotResponse(inputMessage, conversationHistory);

            const botResponse = {
                id: newMessages.length + 1,
                text: botResponseText,
                sender: 'bot',
                timestamp: new Date()
            };

            setMessages(prev => [...prev, botResponse]);
        } catch (error) {
            console.error('Error getting bot response:', error);
            const errorResponse = {
                id: newMessages.length + 1,
                text: 'Maaf, terjadi kesalahan. Silakan coba lagi. 😔',
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorResponse]);
        } finally {
            setIsTyping(false);
        }
    };

    const quickQuestions = [
        '📍 Top 5 destinasi Bandung',
        '🍜 Kuliner wajib coba',
        '💰 Estimasi budget 3 hari',
        '🚗 Sewa mobil atau motor?'
    ];

    const handleQuickQuestion = (question) => {
        setInputMessage(question.replace(/[📍🗺️💰🍜]/g, '').trim());
    };

    return (
        <>
            {/* Floating Chat Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-controls={chatWindowId}
                aria-label={isOpen ? 'Tutup chat' : 'Buka chat'}
                className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-button text-button-text shadow-sm transition-colors duration-200 hover:bg-button/90 motion-safe:hover:scale-105"
            >
                {isOpen ? (
                    <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                ) : (
                    <span className="relative">
                        <ChatBubbleLeftRightIcon className="h-6 w-6" aria-hidden="true" />
                        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-tertiary motion-safe:animate-ping" aria-hidden="true"></span>
                        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-tertiary" aria-hidden="true"></span>
                    </span>
                )}
            </button>

            {/* Chat Window */}
            <div
                id={chatWindowId}
                className={`fixed bottom-24 right-6 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-card border border-secondary bg-main shadow-sm transition-all duration-200 ${
                    isOpen ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none invisible translate-y-2 scale-95 opacity-0'
                }`}
            >
                {/* Header */}
                <div className="flex items-center gap-3 bg-button px-4 py-3 text-button-text">
                    <div className="relative">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-main">
                            <SparklesIcon className="h-6 w-6 text-button" aria-hidden="true" />
                        </div>
                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-button bg-green-500" aria-hidden="true"></span>
                    </div>
                    <div>
                        <h3 className="font-semibold">Andi - Tour Guide</h3>
                        <p className="text-xs">Berpengalaman 15 tahun</p>
                    </div>
                </div>

                {/* Messages */}
                <div className="h-96 max-w-full space-y-4 overflow-y-auto bg-background p-4">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                                    message.sender === 'user'
                                        ? 'bg-button text-button-text'
                                        : 'border border-secondary bg-main text-headline shadow-sm'
                                }`}
                            >
                                <p className="whitespace-pre-line text-sm">{message.text}</p>
                                <p className={`mt-1 text-xs ${
                                    message.sender === 'user' ? 'text-button-text' : 'text-paragraph'
                                }`}>
                                    {message.timestamp.toLocaleTimeString('id-ID', {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </p>
                            </div>
                        </div>
                    ))}

                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="rounded-2xl border border-secondary bg-main px-4 py-3 shadow-sm">
                                <div className="flex space-x-2" role="status" aria-label="Andi sedang mengetik">
                                    <div className="h-2 w-2 rounded-full bg-paragraph motion-safe:animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                    <div className="h-2 w-2 rounded-full bg-paragraph motion-safe:animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="h-2 w-2 rounded-full bg-paragraph motion-safe:animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Quick Questions */}
                {messages.length <= 2 && (
                    <div className="border-t border-secondary bg-main px-4 py-3">
                        <p className="mb-2 text-sm text-paragraph">Pertanyaan cepat:</p>
                        <div className="flex flex-wrap gap-2">
                            {quickQuestions.map((question, index) => (
                                <button
                                    type="button"
                                    key={index}
                                    onClick={() => handleQuickQuestion(question)}
                                    className="inline-flex h-10 items-center rounded-full border border-secondary bg-background px-4 text-sm font-medium text-headline transition-colors hover:border-button hover:text-button"
                                >
                                    {question}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input */}
                <form onSubmit={handleSendMessage} className="border-t border-secondary bg-main p-4">
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            aria-label="Ketik pertanyaan Anda"
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            placeholder="Ketik pertanyaan Anda..."
                            className={`${fieldBase} ${fieldBorder} min-w-0 flex-1 px-4`}
                        />
                        <Button
                            type="submit"
                            disabled={!inputMessage.trim()}
                            aria-label="Kirim pesan"
                            className="h-10 w-10 shrink-0 px-0"
                        >
                            <PaperAirplaneIcon className="h-5 w-5" aria-hidden="true" />
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
