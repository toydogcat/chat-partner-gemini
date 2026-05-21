import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Volume2, 
  Send, 
  Sparkles, 
  Languages, 
  Globe,
  Trash2,
  BookOpen,
  CheckCircle,
  HelpCircle,
  Play,
  RotateCcw,
  BookOpenCheck,
  Award,
  ChevronRight,
  User,
  ExternalLink,
  Menu
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import PracticePanel from './components/PracticePanel';
import { ChatStyle, LearningGoal, ChatMessage, LANGUAGES, LanguageOption } from './types';
import { chatWithAI } from './lib/gemini';

// Speech recognition setup safely for SSR / Iframe environments
const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export default function App() {
  // Application State
  const [chatStyle, setChatStyle] = useState<ChatStyle>('balanced');
  const [learningGoal, setLearningGoal] = useState<LearningGoal>('Casual Conversation');
  const [isMaleVoice, setIsMaleVoice] = useState<boolean>(false);
  const [searchEnabled, setSearchEnabled] = useState<boolean>(true);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption>(LANGUAGES[0]);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  
  // Conversation History
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const cached = localStorage.getItem('linguaflow_messages_v1');
    return cached ? JSON.parse(cached) : [];
  });

  // Input States
  const [inputText, setInputText] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Active Modular Panel for Exercises
  const [activePracticeType, setActivePracticeType] = useState<'vocabulary' | 'grammar' | null>(null);

  // Audio & Voice Recording States
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const [pulseVolume, setPulseVolume] = useState<number[]>([12, 24, 16, 20]);

  // Audio Synthesis tracking ID
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  // Refs for Scroll & Web Speech
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const waveIntervalRef = useRef<any>(null);

  // Vercount (Busuanzi compatible) script injection
  useEffect(() => {
    if (document.querySelector('script[data-vercount="true"]')) {
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.vercount.one/js';
    script.crossOrigin = 'anonymous';
    script.dataset.vercount = 'true';
    document.body.appendChild(script);
  }, []);

  // Sync session messages to localStorage
  useEffect(() => {
    localStorage.setItem('linguaflow_messages_v1', JSON.stringify(messages));
    scrollToBottom();
  }, [messages]);

  // Handle Speech Recognition Setup on Language change
  useEffect(() => {
    if (SpeechRecognitionAPI) {
      try {
        const rec = new SpeechRecognitionAPI();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = selectedLanguage.recognitionLocale;

        rec.onstart = () => {
          setIsRecording(true);
          setRecognitionError(null);
          // Start simulated audio wave
          waveIntervalRef.current = setInterval(() => {
            setPulseVolume(Array.from({ length: 12 }, () => Math.floor(Math.random() * 24) + 4));
          }, 100);
        };

        rec.onresult = (event: any) => {
          const resultText = Array.from(event.results)
            .map((res: any) => res[0].transcript)
            .join('');
          setInputText(resultText);
        };

        rec.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'not-allowed') {
            setRecognitionError('麥克風權限被拒絕，請在瀏覽器設定中允許使用麥克風。');
          } else {
            setRecognitionError(`Voice recognition: ${event.error}`);
          }
          stopRecording();
        };

        rec.onend = () => {
          stopRecording();
        };

        recognitionRef.current = rec;
      } catch (err) {
        console.error('Failed to initialize speech recognition:', err);
      }
    }

    return () => {
      stopRecording();
    };
  }, [selectedLanguage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const startRecording = () => {
    if (speakingMessageId) {
      window.speechSynthesis?.cancel();
      setSpeakingMessageId(null);
    }

    if (!SpeechRecognitionAPI) {
      setRecognitionError('您的瀏覽器不支援 Web Speech API。您可以直接在下方打字！');
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }
    } catch (e) {
      console.error('Error starting recognition:', e);
      stopRecording();
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (waveIntervalRef.current) {
      clearInterval(waveIntervalRef.current);
      waveIntervalRef.current = null;
    }
    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    } catch (e) {}
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // Synthesis Speach Outloud
  const handleSpeakAudio = (text: string, messageId: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingMessageId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedLanguage.code;
    
    // Find matched gender voice
    const voices = window.speechSynthesis.getVoices();
    const targetVoice = voices.find(v => {
      const languageMatch = v.lang.toLowerCase().includes(selectedLanguage.recognitionLocale.toLowerCase()) || 
                            selectedLanguage.recognitionLocale.toLowerCase().includes(v.lang.toLowerCase());
      if (languageMatch) {
         const nameLower = v.name.toLowerCase();
         if (isMaleVoice) {
           return nameLower.includes('male') || nameLower.includes('david') || nameLower.includes('ichiro') || nameLower.includes('daniel') || nameLower.includes('guy');
         } else {
           return nameLower.includes('female') || nameLower.includes('zira') || nameLower.includes('hazel') || nameLower.includes('susan') || nameLower.includes('google') || nameLower.includes('natural');
         }
      }
      return false;
    }) || voices.find(v => v.lang.toLowerCase().includes(selectedLanguage.recognitionLocale.toLowerCase()));

    if (targetVoice) {
      utterance.voice = targetVoice;
    }

    utterance.onend = () => {
      setSpeakingMessageId(null);
    };

    utterance.onerror = () => {
      setSpeakingMessageId(null);
    };

    setSpeakingMessageId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  // Send request to server AI
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText !== undefined ? customText : inputText;
    if (!textToSend.trim() || isSending) return;

    // Reset inputs
    if (customText === undefined) {
      setInputText('');
    }
    setServerError(null);
    setRecognitionError(null);
    setIsSending(true);

    // Create user message
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      // Map format history to avoid payloads overload
      const simplifiedHistory = messages.slice(-8).map(m => ({
        role: m.role,
        text: m.text
      }));

      const result = await chatWithAI({
        message: textToSend,
        history: simplifiedHistory,
        style: chatStyle,
        goal: learningGoal,
        language: selectedLanguage.name,
        searchEnabled: searchEnabled
      });
      
      if (result.success && result.data) {
        const aiResponse = result.data;
        
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: aiResponse.reply,
          timestamp: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }),
          correctedUserInput: aiResponse.correctedUserInput,
          evaluation: aiResponse.evaluation,
          replyTranslation: aiResponse.replyTranslation,
          suggestions: aiResponse.suggestions,
          searchSources: result.searchSources || []
        };

        setMessages((prev) => [...prev, assistantMsg]);

        // Auto speak assistant's voice reaction!
        setTimeout(() => {
          handleSpeakAudio(aiResponse.reply, assistantMsg.id);
        }, 300);

      } else {
        throw new Error(result.error || 'Gemini 伺服器回傳無效。');
      }

    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || '連線錯誤。請點擊平台右上角/Settings > Secrets 面板置入您的 API Key 或確認付費帳戶額度。';
      setServerError(`無法取得 AI 回應：${errorMessage}`);
      
      // Post error notification fallback
      const errorResponseMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `⚠️ 系統提示：\n\n${errorMessage}`,
        timestamp: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorResponseMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('確定要清空所有的學習對話紀錄嗎？')) {
      setMessages([]);
      localStorage.removeItem('linguaflow_messages_v1');
      setServerError(null);
    }
  };

  const handleSuggestionSelect = (suggestion: string) => {
    setInputText(suggestion);
    handleSendMessage(suggestion);
  };

  // Pick contextual default suggestion depending on the selected target language
  const getContextualSuggestion = () => {
    switch (selectedLanguage.code) {
      case 'ja-JP':
        return '“東京の新しい観光スポットについて話しましょう。最近行きたい場所はありますか？”';
      case 'es-ES':
        return '“La gastronomía española es famosa mundialmente. ¿Cuál es tu plato español preferido?”';
      case 'fr-FR':
        return '“Racontez-moi vos projets pour le week-end prochain. Est-ce que vous allez voyager?”';
      case 'de-DE':
        return '“Wie finden Sie das Wetter heute? Lassen Sie uns über Ihre Hobbys sprechen.”';
      default:
        return '“I read that global travel has set historic records this year. What is your dream destination for a vacation?”';
    }
  };

  return (
    <div className="w-full h-screen bg-[#FDFBF7] flex overflow-hidden text-[#3D3D3D] font-sans" id="linguaflow-app-root">
      
      {/* Sidebar controls */}
      <Sidebar 
        chatStyle={chatStyle}
        setChatStyle={setChatStyle}
        learningGoal={learningGoal}
        setLearningGoal={setLearningGoal}
        isMaleVoice={isMaleVoice}
        setIsMaleVoice={setIsMaleVoice}
        searchEnabled={searchEnabled}
        setSearchEnabled={setSearchEnabled}
        onSelectPractice={(type) => {
          setActivePracticeType(type);
          setSidebarOpen(false);
        }}
        activePracticeType={activePracticeType}
        serverError={serverError}
        isOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
      />

      {/* Main Content Hub */}
      <main className="flex-1 w-full shrink-0 lg:shrink lg:w-auto min-w-0 flex flex-col relative h-full overflow-hidden" id="main-content-pane">
        
        {activePracticeType ? (
          // Dynamic Practice module overlay
          <PracticePanel 
            type={activePracticeType}
            languageName={selectedLanguage.name}
            goal={learningGoal}
            onClose={() => setActivePracticeType(null)}
          />
        ) : (
          // Main Voice Chat Interaction Interface
          <div className="flex-grow flex flex-col h-full overflow-hidden relative">
            
            {/* Topbar Header */}
            <header className="h-20 border-b border-[#E8DCCA] flex items-center justify-between px-3 sm:px-6 md:px-10 bg-white/40 shrink-0" id="chat-topbar">
              <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                {/* Mobile sidebar settings trigger button */}
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-1.5 hover:bg-[#F2EDE4] active:bg-[#E8DCCA] rounded-xl text-[#5A5A40] transition-all shrink-0"
                  aria-label="Open settings menu"
                  id="mobile-sidebar-toggle"
                >
                  <Menu className="w-5.5 h-5.5" />
                </button>

                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#E8DCCA] flex items-center justify-center text-xl overflow-hidden shadow-inner shrink-0">
                  <img 
                    src={`https://api.dicebear.com/7.x/bottts/svg?seed=${selectedLanguage.code}`} 
                    alt="AI Language Partner Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold flex items-center gap-1 text-[#3D3D3D] truncate">
                    <span className="hidden xs:inline">AI 語伴:</span> 
                    <span className="text-[#7D8F69] font-serif italic text-xs sm:text-base flex items-center gap-1 shrink-0">
                      {selectedLanguage.flag} {selectedLanguage.name}
                    </span>
                  </div>
                  <div className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider opacity-60 flex items-center gap-1 text-[#5A5A40] truncate">
                    <span className="w-1.5 h-1.5 bg-[#7D8F69] rounded-full inline-block animate-pulse shrink-0"></span>
                    <span className="truncate">{searchEnabled ? '搜尋已啟動' : '標準模式'}</span>
                  </div>
                </div>
              </div>

              {/* Language Selection Bar */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" id="language-toggle-menu">
                <span className="text-xs font-semibold text-[#5A5A40] hidden lg:inline-block">學習目標語:</span>
                
                {/* Desktop pill menu */}
                <div className="hidden sm:flex gap-1 bg-[#F2EDE4] p-1 rounded-xl border border-[#E8DCCA]">
                  {LANGUAGES.map((lang) => {
                    const isSelected = selectedLanguage.code === lang.code;
                    return (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setSelectedLanguage(lang);
                          setMessages([]); // Clears current voice thread to switch context safely
                        }}
                        className={`px-2 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1 ${
                          isSelected 
                            ? 'bg-white text-[#7D8F69] shadow-sm font-semibold' 
                            : 'text-[#5A5A40] hover:text-[#3D3D3D] hover:bg-white/30'
                        }`}
                        title={lang.name}
                        id={`lang-btn-${lang.code}`}
                      >
                        <span className="text-sm shrink-0">{lang.flag}</span>
                        <span className="hidden md:inline shrink-0">{lang.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile custom select selector dropdown */}
                <div className="sm:hidden relative">
                  <select
                    value={selectedLanguage.code}
                    onChange={(e) => {
                      const target = LANGUAGES.find(l => l.code === e.target.value);
                      if (target) {
                        setSelectedLanguage(target);
                        setMessages([]); // Clears current voice thread to switch context safely
                      }
                    }}
                    className="appearance-none bg-white border border-[#E8DCCA] text-[#5A5A40] text-xs font-bold rounded-xl pl-2.5 pr-7 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#7D8F69]"
                    id="mobile-lang-select"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name.split(' ')[0].replace('(', '')}
                      </option>
                    ))}
                  </select>
                  {/* custom indicator arrow icon */}
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[#5A5A40] text-[9px]">▼</div>
                </div>
                
                {messages.length > 0 && (
                  <button
                    onClick={handleClearHistory}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-200"
                    title="重新開始對話"
                    id="clear-logs-btn"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                )}
              </div>
            </header>

            {/* Conversation Flow Feed */}
            <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-10 sm:py-8 space-y-6 sm:space-y-8 bg-[#FDFBF7]" id="chat-messages-container">
              
              {messages.length === 0 ? (
                /* Welcome suggestion and visual instructions */
                <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-10 py-12" id="welcome-prompt-panel">
                  <div className="space-y-4">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D67D5F] block">Contextual Suggestion</span>
                    <blockquote className="font-serif text-2xl italic leading-relaxed text-[#5A5A40] px-4">
                      {getContextualSuggestion()}
                    </blockquote>
                    <p className="text-xs text-[#D67D5F] italic font-semibold font-serif">
                      點選下方麥克風，即可用「{selectedLanguage.name}」與我對談，我會替您修正文法與發音缺陷。
                    </p>
                  </div>

                  {/* Empty state visual guides */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full" id="welcome-features-grid">
                    <div className="bg-[#F9F6F0] p-5 rounded-2xl border border-[#E8DCCA] text-left space-y-2">
                      <div className="text-lg">🎯 學習導向</div>
                      <p className="text-xs text-[#5A5A40] leading-relaxed">
                        目前設定為「{learningGoal}」。AI 將藉由{chatStyle === 'coach' ? '嚴格的教師' : chatStyle === 'chitchat' ? '超自然聊天' : '平衡'}手法引領您練習。
                      </p>
                    </div>
                    <div className="bg-[#F9F6F0] p-5 rounded-2xl border border-[#E8DCCA] text-left space-y-2">
                      <div className="text-lg">🌐 Google 即時搜尋</div>
                      <p className="text-xs text-[#5A5A40] leading-relaxed">
                        在閒聊中你可以詢問世界局勢、近期體育、天氣或新聞，AI 會即時查網並把最貼切的在地用法帶入糾正！
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                /* Active messages thread */
                <div className="space-y-8 max-w-3xl mx-auto" id="custom-message-feed">
                  {messages.map((msg) => {
                    const isAi = msg.role === 'assistant';
                    
                    if (isAi) {
                      return (
                        <div key={msg.id} className="space-y-4" id={`msg-turn-${msg.id}`}>
                          {/* AI partner dialog bubble card */}
                          <div className="bg-white rounded-2xl border border-[#E8DCCA] shadow-sm p-6 space-y-4">
                            
                            {/* Dialogue header */}
                            <div className="flex items-center justify-between border-b border-[#F2EDE4] pb-3">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-[#E8DCCA] flex items-center justify-center text-xs overflow-hidden shadow-inner">
                                  <img 
                                    src={`https://api.dicebear.com/7.x/bottts/svg?seed=${selectedLanguage.code}`} 
                                    alt="AI Bot"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <span className="text-xs font-bold text-[#7D8F69] tracking-wider uppercase font-serif">AI Companion</span>
                                <span className="text-[10px] text-gray-400">{msg.timestamp}</span>
                              </div>

                              <button
                                onClick={() => handleSpeakAudio(msg.text, msg.id)}
                                className={`p-2 rounded-xl border transition-all flex items-center gap-1 text-xs font-semibold ${
                                  speakingMessageId === msg.id 
                                    ? 'bg-[#D67D5F] text-white border-[#D67D5F]' 
                                    : 'bg-[#F2EDE4] text-[#5A5A40] border-[#E8DCCA] hover:border-[#7D8F69]'
                                }`}
                                id={`speak-btn-${msg.id}`}
                              >
                                {speakingMessageId === msg.id ? (
                                  <>
                                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
                                    播放中 (Stop)
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3.5 h-3.5" /> Speak Out loud
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Dialogue primary body text */}
                            <div className="text-base select-text font-serif leading-relaxed text-[#3D3D3D]">
                              {msg.text}
                            </div>

                            {/* Optional Translation */}
                            {msg.replyTranslation && (
                              <details className="text-xs text-[#5A5A40] bg-[#F9F6F0] p-3 rounded-xl border border-[#E8DCCA]/80 cursor-pointer">
                                <summary className="font-semibold select-none text-[#7D8F69] hover:underline">中文對照與生字輔助 View Translation</summary>
                                <p className="mt-2 text-[#5A5A40]/90 leading-relaxed font-sans select-text hover:bg-amber-50/20">{msg.replyTranslation}</p>
                              </details>
                            )}

                            {/* Evaluation Report */}
                            {msg.evaluation && (
                              <div className="bg-[#F9F6F0] rounded-xl p-4 border border-[#E8DCCA] space-y-3" id="ai-evaluation-metrics">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold uppercase tracking-wider text-[#D67D5F] flex items-center gap-1">
                                    <Award className="w-4 h-4 text-[#D67D5F]" /> 學習評估 Report
                                  </span>
                                  <div className="flex gap-4 text-xs">
                                    <span className="font-semibold text-[#5A5A40]">
                                      Grammar分: <strong className="text-[#7D8F69] text-sm">{msg.evaluation.grammarScore}</strong>/10
                                    </span>
                                    <span className="font-semibold text-[#5A5A40]">
                                      Vocab分: <strong className="text-[#7D8F69] text-sm">{msg.evaluation.vocabularyScore}</strong>/10
                                    </span>
                                  </div>
                                </div>
                                
                                {msg.evaluation.pronunciationTip && (
                                  <div className="text-xs text-[#5A5A40] leading-relaxed select-text">
                                    💡 <strong className="text-[#3D3D3D]">發音與咬字建議：</strong>{msg.evaluation.pronunciationTip}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Google Search grounding source references */}
                            {msg.searchSources && msg.searchSources.length > 0 && (
                              <div className="bg-[#F2EDE4]/30 rounded-xl p-3 border border-[#E8DCCA]/60 text-xs text-[#5a5a40]" id="grounding-search-citations">
                                <span className="font-bold text-[#7D8F69] uppercase tracking-wider block mb-1">🔗 Google Grounding Sources</span>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {msg.searchSources.map((src, sIdx) => (
                                    <a
                                      key={sIdx}
                                      href={src.uri}
                                      target="_blank"
                                      rel="noreferrer noopener"
                                      className="inline-flex items-center gap-1 bg-white hover:bg-[#F2EDE4]/60 px-2 py-1 rounded-lg border border-[#E8DCCA] text-stone-600 transition-all font-medium"
                                      id={`grounding-link-${sIdx}`}
                                    >
                                      {src.title} <ExternalLink className="w-3 h-3 text-[#D67D5F]" />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Suggested speaking prompt pills */}
                          {msg.suggestions && msg.suggestions.length > 0 && (
                            <div className="space-y-2 max-w-2xl" id="speaking-prompts-suggestions">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-[#D67D5F] block">你可以這樣回答 AI Companion (Tap to Say):</span>
                              <div className="flex flex-col sm:flex-row gap-2">
                                {msg.suggestions.map((sug, sIdx) => (
                                  <button
                                    key={sIdx}
                                    onClick={() => handleSuggestionSelect(sug)}
                                    className="px-4 py-2.5 bg-white hover:bg-[#F2EDE4] active:bg-[#E8DCCA]/50 text-left text-xs font-semibold rounded-xl border border-[#E8DCCA] text-[#5A5A40] shadow-sm hover:shadow transition-all duration-200"
                                    id={`suggestion-btn-${sIdx}`}
                                  >
                                    🗣️ {sug}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    } else {
                      // USER voice / text dialogue turn container
                      return (
                        <div key={msg.id} className="space-y-2 max-w-2xl mr-auto" id={`user-turn-${msg.id}`}>
                          
                          {/* Raw and corrected translation review */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold uppercase text-[#D67D5F] font-serif tracking-wider">You Spoke</span>
                            <span className="text-[10px] text-gray-400">{msg.timestamp}</span>
                          </div>

                          {/* Raw input text */}
                          <div className="text-lg font-serif italic text-[#3D3D3D] leading-relaxed bg-[#F2EDE4]/30 p-4 rounded-2xl border border-[#E8DCCA] select-text">
                            “{msg.text}”
                          </div>

                          {/* Grammatic adjustments overlay */}
                          {messages[messages.indexOf(msg) + 1]?.correctedUserInput && (
                            <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200 space-y-2" id="grammar-review-details">
                              {messages[messages.indexOf(msg) + 1]?.correctedUserInput?.hasCorrection ? (
                                <>
                                  <div className="text-xs text-orange-900 leading-relaxed font-sans">
                                    ✏️ <strong className="text-orange-900">推薦訂正：</strong>“{messages[messages.indexOf(msg) + 1]?.correctedUserInput?.corrected}”
                                  </div>
                                  <div className="text-xs text-stone-600 leading-relaxed pl-4 font-sans border-l-2 border-orange-200 select-text">
                                    💡 {messages[messages.indexOf(msg) + 1]?.correctedUserInput?.explanation}
                                  </div>
                                </>
                              ) : (
                                <div className="text-xs text-emerald-800 flex items-center gap-1.5 font-bold">
                                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                                  太棒了！您這句對話無可挑惕，文法及用詞表達完全正確！
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    }})}

                    <div ref={messagesEndRef} />
                  </div>
              )}
            </div>

            {/* Microphones Status Errors banner */}
            {recognitionError && (
              <div className="bg-red-50 border-t border-red-200 text-xs text-red-800 p-3 text-center shrink-0 flex items-center justify-center gap-1" id="voice-error-banner">
                <span>⚠️ {recognitionError}</span>
              </div>
            )}

            {/* Central Main Voice Input Block */}
            <div className="border-t border-[#E8DCCA] bg-[#F9F6F0] p-4 sm:p-6 shrink-0 flex flex-col items-center gap-2.5 sm:gap-4 relative" id="voice-input-housing">
              
              <div className="w-full max-w-2xl flex items-center gap-3 sm:gap-4" id="speech-and-text-integration">
                
                {/* Visual mic toggle circle */}
                <div className="relative shrink-0">
                  {isRecording && (
                    <div className="absolute inset-0 animate-ping rounded-full bg-[#7D8F69] opacity-25"></div>
                  )}
                  <button
                    onClick={toggleRecording}
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-md flex items-center justify-center border-4 border-white transition-all ${
                      isRecording ? 'bg-[#D67D5F]' : 'bg-[#7D8F69] hover:bg-[#6e7f5c]'
                    }`}
                    title={isRecording ? '停止錄音。AI 將自動為您解析' : '點擊語音輸入與 AI 交談'}
                    id="primary-mic-trigger"
                    aria-label="Toggle voice input"
                  >
                    <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </button>
                </div>

                {/* Primary Integrated Text Area fallback and edit */}
                <div className="flex-1 relative flex items-center" id="voice-input-input-wrapper">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSendMessage();
                      }
                    }}
                    placeholder={isRecording ? '正在傾聽中，請直接說話...' : selectedLanguage.placeholder}
                    disabled={isSending}
                    className="w-full bg-white border-2 border-[#E8DCCA] focus:border-[#7D8F69] rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3.5 pr-12 sm:pr-14 text-xs sm:text-sm text-[#3D3D3D] focus:outline-none focus:ring-2 focus:ring-[#7D8F69]/20 transition-all shadow-inner"
                    id="main-voice-input-textbar"
                  />
                  
                  {inputText.trim() && (
                    <button
                      onClick={() => handleSendMessage()}
                      disabled={isSending}
                      className="absolute right-2.5 p-1.5 bg-[#7D8F69] hover:bg-[#6e7f5c] text-white rounded-xl transition-all shadow-sm"
                      title="發送對話 Send"
                      id="text-send-btn"
                    >
                      <Send className="w-4.5 h-4.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Speech listener guide text */}
              <div className="text-center">
                {isRecording ? (
                  <p className="text-[10px] sm:text-xs text-[#D67D5F] font-bold animate-pulse">正在聆聽您的發音：說完對話後再點一次麥克風即可傳送</p>
                ) : isSending ? (
                  <p className="text-[10px] sm:text-xs text-[#7D8F69] italic font-semibold flex items-center gap-1 justify-center">
                    <span className="w-1.5 h-1.5 bg-[#7D8F69] rounded-full animate-ping"></span>
                    AI Companion 正在組織想法、批改文法與咬字音調...
                  </p>
                ) : (
                  <p className="text-[10px] sm:text-[11px] text-[#5A5A40] opacity-70 italic px-2">你可以點麥克風口說口語輸入，或者直接在此編輯打字以發送對話。</p>
                )}
              </div>

              {/* Fine-grained visual waveform (Static/Dynamic theme) */}
              <div className={`h-10 sm:h-14 flex items-center justify-center gap-1 px-8 opacity-25 shrink-0 ${isRecording ? 'flex' : 'hidden sm:flex'}`} id="visual-waveform-indicator">
                {isRecording ? (
                  Array.from({ length: 24 }).map((_, waveIdx) => (
                    <div
                      key={waveIdx}
                      style={{ height: `${pulseVolume[waveIdx % pulseVolume.length]}px` }}
                      className="w-1 bg-[#7D8F69] rounded-full transition-all duration-100"
                    />
                  ))
                ) : (
                  <>
                    <div className="w-1 h-2 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-4 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-6 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-10 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-7 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-5 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-8 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-12 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-9 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-6 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-4 bg-[#7D8F69] rounded-full"></div>
                    <div className="w-1 h-2 bg-[#7D8F69] rounded-full"></div>
                  </>
                )}
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
