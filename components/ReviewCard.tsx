import React, { useState } from 'react';
import { ParsedEvent, POPULAR_TIMEZONES } from '../types';
import { ArrowLeft, CalendarCheck, Edit2, Link as LinkIcon, Mail, MapPin } from 'lucide-react';

interface ReviewCardProps {
  event: ParsedEvent;
  timezone: string;
  onBack: () => void;
  onConfirm: (finalEvent: ParsedEvent, timezone: string) => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ event, timezone, onBack, onConfirm }) => {
  const [editedEvent, setEditedEvent] = useState<ParsedEvent>(event);
  const [selectedTimezone, setSelectedTimezone] = useState(timezone);

  const handleInputChange = (field: keyof ParsedEvent, value: string | string[]) => {
    setEditedEvent(prev => ({ ...prev, [field]: value }));
  };

  const handleAttendeesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const emails = e.target.value.split(',').map(s => s.trim()).filter(s => s);
    handleInputChange('attendees', emails);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in-up">
      <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <CalendarCheck className="w-6 h-6" />
          确认会议信息
        </h2>
        <button 
            onClick={onBack}
            className="text-white/80 hover:text-white flex items-center gap-1 text-sm font-medium transition"
        >
            <ArrowLeft className="w-4 h-4" /> 返回修改
        </button>
      </div>

      <div className="p-8 space-y-6">
        {/* Title */}
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">会议主题</label>
            <input
                type="text"
                value={editedEvent.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full text-lg font-semibold border-b-2 border-gray-200 focus:border-blue-500 outline-none py-1 transition-colors"
            />
        </div>

        {/* Time & Zone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                <input
                    type="datetime-local"
                    value={editedEvent.startDate.slice(0, 16)}
                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                <input
                    type="datetime-local"
                    value={editedEvent.endDate.slice(0, 16)}
                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">时区</label>
            <select
                value={selectedTimezone}
                onChange={(e) => setSelectedTimezone(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
            >
                {POPULAR_TIMEZONES.map(tz => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                ))}
            </select>
        </div>

        {/* Location */}
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <MapPin className="w-4 h-4" /> 地点 / 链接
            </label>
            <div className="relative">
                <input
                    type="text"
                    value={editedEvent.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full pl-10 bg-gray-50 border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   {editedEvent.location.toLowerCase().includes('google meet') ? 
                    <LinkIcon className="w-4 h-4 text-green-600" /> : 
                    <MapPin className="w-4 h-4 text-gray-400" />
                   }
                </div>
            </div>
        </div>

        {/* Attendees */}
        <div>
             <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Mail className="w-4 h-4" /> 邀请人 (用逗号分隔)
            </label>
            <input
                type="text"
                value={editedEvent.attendees.join(', ')}
                onChange={handleAttendeesChange}
                placeholder="email@example.com, boss@example.com"
                className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
            />
        </div>

        {/* Description */}
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Edit2 className="w-4 h-4" /> 备注 / 描述
            </label>
            <textarea
                value={editedEvent.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
        </div>

        {/* Action Button */}
        <button
            onClick={() => onConfirm(editedEvent, selectedTimezone)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 active:translate-y-0 flex justify-center items-center gap-2"
        >
            <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg" alt="Google Calendar" className="w-6 h-6" />
            添加到 Google Calendar
        </button>
      </div>
    </div>
  );
};
