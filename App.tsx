import React, { useState, useEffect } from 'react';
import { AppView, ParsedEvent, HistoryItem, POPULAR_TIMEZONES } from './types';
import { parseEmailToEvent } from './services/geminiService';
import { ReviewCard } from './components/ReviewCard';
import { HistoryList } from './components/HistoryList';
import { Calendar as CalendarIcon, Loader2, Send } from 'lucide-react';

const STORAGE_KEY = 'meeting_scheduler_history';
const MAX_HISTORY = 30;

// Helper to format dates for Google Calendar URL (YYYYMMDDThhmmss)
const formatDateForUrl = (dateStr: string): string => {
  return dateStr.replace(/-|:|\.\d{3}/g, '');
};

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.INPUT);
  const [emailContent, setEmailContent] = useState('');
  const [timezone, setTimezone] = useState('Europe/London'); // Default London
  const [isLoading, setIsLoading] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<ParsedEvent | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history helper
  const saveHistory = (newHistory: HistoryItem[]) => {
    const trimmed = newHistory.slice(0, MAX_HISTORY);
    setHistory(trimmed);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  };

  const handleProcess = async () => {
    if (!emailContent.trim()) return;
    setIsLoading(true);
    try {
      const event = await parseEmailToEvent(emailContent, timezone);
      setCurrentEvent(event);
      setView(AppView.REVIEW);
    } catch (error) {
      alert("解析失败，请稍后重试。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = (event: ParsedEvent, finalTimezone: string) => {
    // 1. Construct Google Calendar URL
    const baseUrl = "https://calendar.google.com/calendar/render";
    const action = "TEMPLATE";
    const text = encodeURIComponent(event.title);
    
    // Simple ISO cleaning. For production, better library like date-fns-tz is recommended
    // but here we rely on the ISO string from input
    const start = formatDateForUrl(event.startDate); 
    const end = formatDateForUrl(event.endDate);
    const dates = `${start}/${end}`;
    
    const details = encodeURIComponent(`${event.description || ''}\n\nVia Smart Scheduler`);
    const location = encodeURIComponent(event.location);
    const ctz = encodeURIComponent(finalTimezone);
    const add = event.attendees.map(email => encodeURIComponent(email)).join(',');

    const calendarUrl = `${baseUrl}?action=${action}&text=${text}&dates=${dates}&details=${details}&location=${location}&ctz=${ctz}&add=${add}`;

    // 2. Open in new tab
    window.open(calendarUrl, '_blank');

    // 3. Save to history
    const newItem: HistoryItem = {
      ...event,
      id: Date.now().toString(),
      createdAt: Date.now(),
      timezone: finalTimezone
    };
    saveHistory([newItem, ...history]);

    // 4. Reset flow (optional, or stay on review)
    // setView(AppView.INPUT);
    // setEmailContent('');
  };

  const restoreFromHistory = (item: HistoryItem) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, createdAt, ...eventData } = item;
    setCurrentEvent(eventData);
    setTimezone(item.timezone);
    setView(AppView.REVIEW);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView(AppView.INPUT)}>
            <div className="bg-blue-600 p-2 rounded-lg">
                <CalendarIcon className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">Smart Scheduler</h1>
          </div>
          
          <div className="flex gap-4">
             <button 
                onClick={() => setView(AppView.INPUT)}
                className={`text-sm font-medium transition ${view === AppView.INPUT ? 'text-blue-600' : 'text-gray-500 hover:text-gray-800'}`}
             >
                新建日程
             </button>
             <button 
                onClick={() => setView(AppView.HISTORY)}
                className={`text-sm font-medium transition ${view === AppView.HISTORY ? 'text-blue-600' : 'text-gray-500 hover:text-gray-800'}`}
             >
                历史记录
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 w-full">
        {view === AppView.INPUT && (
          <div className="animate-fade-in space-y-8">
            <div className="text-center space-y-2 mb-10">
                <h2 className="text-3xl font-bold text-gray-900">一键生成会议日程</h2>
                <p className="text-gray-500">粘贴邮件内容，AI 自动提取时间、地点和参与人</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 max-w-3xl mx-auto">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">邮件/消息内容</label>
                        <textarea
                            value={emailContent}
                            onChange={(e) => setEmailContent(e.target.value)}
                            placeholder="例如：Hi team, let's have a sync up about the Q4 roadmap next Tuesday at 2pm London time. Bob and Alice should join."
                            className="w-full h-40 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none transition"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">确认参考时区</label>
                            <div className="relative">
                                <select
                                    value={timezone}
                                    onChange={(e) => setTimezone(e.target.value)}
                                    className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl p-3 pr-8 focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    {POPULAR_TIMEZONES.map(tz => (
                                        <option key={tz.value} value={tz.value}>{tz.label}</option>
                                    ))}
                                    {/* Add logic to add more timezones if needed */}
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-500">
                                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-end">
                            <button
                                onClick={handleProcess}
                                disabled={isLoading || !emailContent.trim()}
                                className="w-full bg-black hover:bg-gray-800 text-white font-bold py-3 px-6 rounded-xl shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        分析中...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        生成日程
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        )}

        {view === AppView.REVIEW && currentEvent && (
          <ReviewCard 
            event={currentEvent} 
            timezone={timezone} 
            onBack={() => setView(AppView.INPUT)} 
            onConfirm={handleConfirm} 
          />
        )}

        {view === AppView.HISTORY && (
          <HistoryList 
            history={history} 
            onSelect={restoreFromHistory}
            onClear={() => {
                setHistory([]);
                localStorage.removeItem(STORAGE_KEY);
            }} 
          />
        )}
      </main>
      
      <footer className="py-6 text-center text-gray-400 text-sm">
        Powered by Gemini 2.5 Flash
      </footer>
    </div>
  );
};

export default App;
