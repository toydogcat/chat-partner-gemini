import React, { useState } from 'react';
import { ChatStyle, LearningGoal } from '../types';
import { Sparkles, MessageCircle, AlertCircle, BookOpen, Layers, Check, X, Key } from 'lucide-react';
import { setGeminiApiKey, getGeminiApiKey } from '../lib/gemini';

interface SidebarProps {
  chatStyle: ChatStyle;
  setChatStyle: (style: ChatStyle) => void;
  learningGoal: LearningGoal;
  setLearningGoal: (goal: LearningGoal) => void;
  isMaleVoice: boolean;
  setIsMaleVoice: (isMale: boolean) => void;
  searchEnabled: boolean;
  setSearchEnabled: (enabled: boolean) => void;
  onSelectPractice: (type: 'vocabulary' | 'grammar') => void;
  activePracticeType: 'vocabulary' | 'grammar' | null;
  serverError: string | null;
  isOpen: boolean;
  onCloseSidebar: () => void;
}

export default function Sidebar({
  chatStyle,
  setChatStyle,
  learningGoal,
  setLearningGoal,
  isMaleVoice,
  setIsMaleVoice,
  searchEnabled,
  setSearchEnabled,
  onSelectPractice,
  activePracticeType,
  serverError,
  isOpen,
  onCloseSidebar,
}: SidebarProps) {
  const [keyInput, setKeyInput] = useState(getGeminiApiKey());
  const [isEditingKey, setIsEditingKey] = useState(!getGeminiApiKey());

  const handleSaveKey = () => {
    setGeminiApiKey(keyInput);
    setIsEditingKey(false);
  };

  return (
    <>
      {/* Mobile structural backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity cursor-pointer duration-300"
          onClick={onCloseSidebar}
          id="sidebar-backdrop"
        />
      )}

      <aside
        className={`fixed lg:relative inset-y-0 left-0 w-80 h-full border-r border-[#E8DCCA] bg-[#F9F6F0] p-6 flex flex-col justify-between overflow-y-auto shrink-0 z-50 transition-transform duration-300 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 flex' : '-translate-x-full hidden lg:flex'
        }`}
        id="sidebar-panel"
      >
        <div className="space-y-8">
          {/* Top Header Logo & Close indicator */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-serif italic text-[#7D8F69] font-bold tracking-tight mb-1" id="logo-header">LinguaFlow</h1>
              <p className="text-[10px] tracking-widest uppercase opacity-60 font-semibold text-[#5A5A40]">Language AI Companion</p>
            </div>
            {/* Mobile close button trigger */}
            <button
              onClick={onCloseSidebar}
              className="lg:hidden p-2 hover:bg-[#F2EDE4] rounded-lg text-[#5A5A40] transition-all"
              aria-label="Close settings"
              id="sidebar-mobile-close-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

        {/* API Key Configuration */}
        <section className="space-y-3 bg-white/40 p-4 rounded-2xl border border-[#E8DCCA]">
          <label className="text-xs font-bold uppercase tracking-wider text-[#D67D5F] flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5" /> API 設定 • API Config
          </label>
          {isEditingKey ? (
            <div className="space-y-2">
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="在此貼上您的 Gemini API Key"
                className="w-full bg-white border border-[#E8DCCA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#7D8F69]"
              />
              <button
                onClick={handleSaveKey}
                className="w-full bg-[#7D8F69] text-white py-2 rounded-xl text-xs font-bold hover:bg-[#6e7f5c] transition-colors"
              >
                儲存金鑰 Save Key
              </button>
              <p className="text-[10px] text-[#5A5A40] opacity-70 italic">
                您的金鑰僅儲存在本地瀏覽器中，不會被傳送到第三方伺服器。
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5A5A40] truncate pr-2">
                {keyInput.replace(/./g, '*').slice(0, 15)}...
              </span>
              <button
                onClick={() => setIsEditingKey(true)}
                className="text-xs text-[#7D8F69] font-bold hover:underline shrink-0"
              >
                修改 Edit
              </button>
            </div>
          )}
        </section>

        {/* Server Warning if GEMINI KEY is missing */}
        {serverError && (
          <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-xs text-orange-800 flex items-start gap-2" id="server-error-notice">
            <AlertCircle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">System Status:</span> {serverError}
            </div>
          </div>
        )}

        {/* Chat Style Selection */}
        <section className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[#7D8F69]/80 block">聊天風格 • Style</label>
          <div className="grid grid-cols-1 gap-2" id="chat-style-options">
            <button
              onClick={() => setChatStyle('coach')}
              className={`px-4 py-3 rounded-xl border-2 text-sm font-medium flex items-center justify-between transition-all duration-200 ${
                chatStyle === 'coach'
                  ? 'border-[#7D8F69] bg-[#7D8F69] text-white shadow-sm'
                  : 'border-[#E8DCCA] bg-white hover:border-[#7D8F69] text-[#5A5A40]'
              }`}
              id="style-coach-btn"
            >
              <div className="flex items-center gap-2">
                <span>🎓 專業教練 (Coach)</span>
              </div>
              {chatStyle === 'coach' && <Check className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setChatStyle('balanced')}
              className={`px-4 py-3 rounded-xl border-2 text-sm font-medium flex items-center justify-between transition-all duration-200 ${
                chatStyle === 'balanced'
                  ? 'border-[#7D8F69] bg-[#7D8F69] text-white shadow-sm'
                  : 'border-[#E8DCCA] bg-white hover:border-[#7D8F69] text-[#5A5A40]'
              }`}
              id="style-balanced-btn"
            >
              <div className="flex items-center gap-2">
                <span>⚖️ 雙向平衡 (Balanced)</span>
              </div>
              {chatStyle === 'balanced' && <Check className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setChatStyle('chitchat')}
              className={`px-4 py-3 rounded-xl border-2 text-sm font-medium flex items-center justify-between transition-all duration-200 ${
                chatStyle === 'chitchat'
                  ? 'border-[#7D8F69] bg-[#7D8F69] text-white shadow-sm'
                  : 'border-[#E8DCCA] bg-white hover:border-[#7D8F69] text-[#5A5A40]'
              }`}
              id="style-chitchat-btn"
            >
              <div className="flex items-center gap-2">
                <span>💬 隨意閒聊 (Chitchat)</span>
              </div>
              {chatStyle === 'chitchat' && <Check className="w-4 h-4" />}
            </button>
          </div>
        </section>

        {/* Learning Goal Selection */}
        <section className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[#7D8F69]/80 block">學習目標 • Goal</label>
          <select
            value={learningGoal}
            onChange={(e) => setLearningGoal(e.target.value as LearningGoal)}
            className="w-full bg-white border-2 border-[#E8DCCA] hover:border-[#7D8F69] rounded-xl px-4 py-3 text-sm text-[#5A5A40] focus:outline-none focus:ring-2 focus:ring-[#7D8F69] transition-all"
            id="goal-selector"
          >
            <option value="Casual Conversation">☕ 隨意生活對話 (Casual)</option>
            <option value="Business Communication">💼 商務專業溝通 (Business)</option>
            <option value="Travel & Culture">✈️ 旅遊與文化交流 (Travel)</option>
            <option value="Exam Preparation">📝 考試準備 (IELTS/TOEFL)</option>
          </select>
        </section>

        {/* Daily Practice Modules */}
        <section className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[#7D8F69]/80 block font-semibold">專題練習 • Practice Modules</label>
          <div className="flex flex-col gap-2" id="practice-module-triggers">
            <button
              onClick={() => onSelectPractice('vocabulary')}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:shadow-sm ${
                activePracticeType === 'vocabulary'
                  ? 'bg-[#7D8F69]/10 border-[#7D8F69]'
                  : 'bg-white border-[#E8DCCA] hover:border-[#7D8F69]'
              }`}
              id="practice-vocab-btn"
            >
              <div className="w-10 h-10 rounded-lg bg-[#F2EDE4] flex items-center justify-center text-lg shrink-0">🔤</div>
              <div className="text-left">
                <div className="text-sm font-semibold text-[#3D3D3D]">單字字彙訓練</div>
                <div className="text-[10px] text-[#D67D5F] font-medium">Vocabulary Quiz</div>
              </div>
            </button>

            <button
              onClick={() => onSelectPractice('grammar')}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:shadow-sm ${
                activePracticeType === 'grammar'
                  ? 'bg-[#7D8F69]/10 border-[#7D8F69]'
                  : 'bg-white border-[#E8DCCA] hover:border-[#7D8F69]'
              }`}
              id="practice-grammar-btn"
            >
              <div className="w-10 h-10 rounded-lg bg-[#F2EDE4] flex items-center justify-center text-lg shrink-0">⚖️</div>
              <div className="text-left">
                <div className="text-sm font-semibold text-[#3D3D3D]">文法焦點突破</div>
                <div className="text-[10px] text-[#D67D5F] font-medium">Grammar Focus</div>
              </div>
            </button>
          </div>
        </section>

        {/* Vercount / Busuanzi Statistics */}
        <div className="mt-6 pt-4 border-t border-[#E8DCCA] text-[10px] text-[#5A5A40] opacity-60 space-y-1 font-medium">
          <div id="busuanzi_container_site_pv" className="flex justify-between">
            <span>總瀏覽量 Site PV:</span>
            <span id="busuanzi_value_site_pv">-</span>
          </div>
          <div id="busuanzi_container_site_uv" className="flex justify-between">
            <span>訪客人數 Site UV:</span>
            <span id="busuanzi_value_site_uv">-</span>
          </div>
        </div>
      </div>

      {/* Bottom Configuration Area */}
      <div className="pt-6 mt-8 border-t border-[#E8DCCA] space-y-4" id="bottom-settings-panel">
        <div className="flex justify-between items-center bg-white/40 p-2 rounded-xl border border-[#E8DCCA]/60">
          <span className="text-xs font-bold uppercase text-[#5A5A40]">語音人聲 Voice</span>
          <div className="flex bg-[#F2EDE4] p-1 rounded-lg">
            <button
              onClick={() => setIsMaleVoice(false)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                !isMaleVoice ? 'bg-white text-[#7D8F69] shadow-sm' : 'text-[#5A5A40] hover:text-[#3D3D3D]'
              }`}
              id="voice-female-toggle"
            >
              女聲👩🏻
            </button>
            <button
              onClick={() => setIsMaleVoice(true)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                isMaleVoice ? 'bg-white text-[#7D8F69] shadow-sm' : 'text-[#5A5A40] hover:text-[#3D3D3D]'
              }`}
              id="voice-male-toggle"
            >
              男聲👦🏻
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center bg-white/40 p-2 rounded-xl border border-[#E8DCCA]/60">
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase text-[#5A5A40] flex items-center gap-1">
              AI 上網查詢 Grounding
            </span>
            <span className="text-[9px] text-[#D67D5F] font-medium">即時取得新聞與網頁資料</span>
          </div>
          <button
            onClick={() => setSearchEnabled(!searchEnabled)}
            className={`w-12 h-6 rounded-full relative transition-all duration-300 ${
              searchEnabled ? 'bg-[#7D8F69]' : 'bg-[#E8DCCA]'
            }`}
            id="websearch-toggle-switch"
            aria-label="Toggle web search grounding"
          >
            <div
              className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 ${
                searchEnabled ? 'left-7' : 'left-1'
              }`}
            />
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}
