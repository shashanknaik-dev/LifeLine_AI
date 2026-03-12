import React, { useState, useRef, useEffect } from 'react';

// --- SVG Icon Components ---
const Bot = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 8V4H8" /><rect width="16" height="12" x="4" y="8" rx="2" />
    <path d="M2 14h2" /><path d="M20 14h2" /><path d="M15 13v2" /><path d="M9 13v2" />
  </svg>
);

const User = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);

const Send = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />
  </svg>
);

const Mic = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" />
  </svg>
);

const MicOff = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="2" x2="22" y1="2" y2="22" /><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2" />
    <path d="M5 10v2a7 7 0 0 0 12 5" /><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 .54 1.79" />
    <path d="M12 19v3" />
  </svg>
);

// --- UI Components ---
const Layout = ({ children }) => (
  <div className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col font-sans">
    {children}
  </div>
);

const Card = ({ children, className = '' }) => (
  <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-xl ${className}`}>
    {children}
  </div>
);

const ScrollArea = React.forwardRef(({ children, className = '' }, ref) => (
  <div ref={ref} className={`overflow-y-auto ${className}`}>
    {children}
  </div>
));

const Input = ({ className = '', ...props }) => (
  <input
    className={`flex h-12 w-full rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-4 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${className}`}
    {...props}
  />
);

const Button = ({ children, className = '', variant = 'primary', size = 'md', ...props }) => {
  const baseClasses = 'inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg',
    ghost: 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300',
  };
  const sizeClasses = {
    md: 'h-10 px-6 py-2',
    icon: 'h-10 w-10',
  };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// --- Main Application Component ---
const App = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm Lifeline AI, your emergency health assistant. I can help with health tips, diet suggestions, stress relief, and answer medical questions.\n\nDisclaimer: I am an AI, not a doctor. In emergencies, call 911 immediately.",
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const scrollAreaRef = useRef(null);
  const recognition = useRef(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = false;
      recognition.current.interimResults = false;
      recognition.current.lang = 'en-US';

      recognition.current.onstart = () => setIsListening(true);
      recognition.current.onend = () => setIsListening(false);
      
      recognition.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
      };

      recognition.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
    }
  }, []);

  const generateAIResponse = async (userMessage) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY; 
    
    // UPDATED: Using the specific preview model supported in this environment
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are Lifeline AI, a helpful health assistant. Provide accurate, helpful health information while emphasizing that you're not a replacement for professional medical advice. For emergencies, always direct users to call their local emergency services immediately. Keep responses concise and easy to understand. User message: "${userMessage}"`
            }]
          }]
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content?.parts?.[0]?.text) {
          return "I'm unable to provide a response at this time. Please try rephrasing your question.";
      }
      
      return data.candidates[0].content.parts[0].text;

    } catch (error) {
      console.error('Error calling Gemini API:', error);
      return `I'm having trouble connecting to the server. Please check your internet connection or try again later. (Technical detail: ${error.message})`;
    }
  };

  const handleSendMessage = async (messageText = inputText) => {
    if (!messageText.trim()) return;

    setInputText('');
    
    // Stop listening if we submit manually while listening
    if (isListening && recognition.current) {
        recognition.current.stop();
    }

    const newUserMessage = {
      id: Date.now(),
      text: messageText,
      isUser: true,
      timestamp: new Date()
    };
    
    const loadingMessage = {
      id: Date.now() + 1,
      text: "Thinking...",
      isUser: false,
      timestamp: new Date(),
      isLoading: true
    };

    setMessages(prev => [...prev, newUserMessage, loadingMessage]);

    const aiResponseText = await generateAIResponse(messageText);
    
    setMessages(prev => prev.map(msg => 
      msg.id === loadingMessage.id ? { 
        ...msg, 
        text: aiResponseText,
        isLoading: false
      } : msg
    ));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleVoiceInput = () => {
    if (!recognition.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }
    if (isListening) {
      recognition.current.stop();
    } else {
      recognition.current.start();
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <Layout>
      {/* Responsive container for the chat window */}
      <div className="flex-1 flex items-center justify-center p-0 sm:p-4">
        <div className="flex flex-col h-full w-full max-w-2xl mx-auto shadow-2xl sm:rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                 <Bot className="h-6 w-6 text-white" />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight">Lifeline AI</h1>
                <p className="text-xs text-blue-100 font-medium opacity-90">Medical Assistance & Health Tips</p>
            </div>
          </div>
        </div>
        
        {/* Chat Area */}
        <Card className="flex-1 flex flex-col rounded-t-none border-0">
          <ScrollArea className="flex-1 p-4 bg-gray-50 dark:bg-gray-900" ref={scrollAreaRef}>
            <div className="space-y-6 pb-2">
              {messages.map((message) => (
                <div key={message.id} className={`flex items-end gap-2 ${message.isUser ? 'justify-end' : 'justify-start'}`}>
                  
                  {!message.isUser && (
                    <div className={`flex-shrink-0 rounded-full h-8 w-8 flex items-center justify-center mb-1 shadow-sm ${message.isLoading ? 'bg-blue-100 animate-pulse' : 'bg-white border border-gray-100'}`}>
                       <Bot className="h-5 w-5 text-blue-600" />
                    </div>
                  )}

                  <div className={`max-w-[85%] ${message.isUser ? 'text-right' : 'text-left'}`}>
                    <div 
                        className={`px-5 py-3 rounded-2xl shadow-sm text-sm leading-relaxed whitespace-pre-wrap ${
                            message.isUser 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-100 dark:border-gray-700 rounded-bl-none'
                        }`}
                    >
                      {message.isLoading ? (
                          <div className="flex gap-1 h-5 items-center">
                              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                          </div>
                      ) : (
                          message.text
                      )}
                    </div>
                    {!message.isLoading && (
                        <p className={`text-[10px] text-gray-400 mt-1 px-1 ${message.isUser ? 'text-right' : 'text-left'}`}>
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    )}
                  </div>

                   {message.isUser && (
                    <div className="flex-shrink-0 bg-blue-100 dark:bg-blue-900 rounded-full h-8 w-8 flex items-center justify-center mb-1">
                      <User className="h-5 w-5 text-blue-600 dark:text-blue-300" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
          
          {/* Input Area */}
          <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <div className="flex-1 relative group">
                <Input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask about health, diet, stress..."
                  className="pr-12 pl-5"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className={`absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full transition-all ${
                    isListening ? 'bg-red-50 text-red-500 animate-pulse ring-2 ring-red-100' : 'text-gray-400 hover:text-gray-600'
                  }`}
                  onClick={toggleVoiceInput}
                  title="Toggle voice input"
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
              </div>
              <Button 
                onClick={() => handleSendMessage()} 
                disabled={!inputText.trim() && !isListening}
                className={`h-12 w-12 rounded-full p-0 flex items-center justify-center transition-transform ${inputText.trim() ? 'hover:scale-105 active:scale-95' : ''}`}
              >
                <Send className="h-5 w-5 ml-0.5" />
              </Button>
            </div>
          </div>
        </Card>
        </div>
      </div>
    </Layout>
  );
};

export default App;