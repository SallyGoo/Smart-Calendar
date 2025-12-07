import React from 'react';
import { HistoryItem } from '../types';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, onSelect, onClear }) => {
  if (history.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500 bg-white rounded-xl shadow-sm">
        <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
        <p>暂无历史记录</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">历史记录 (最近30条)</h2>
        <button 
          onClick={onClear}
          className="text-sm text-red-500 hover:text-red-700 font-medium"
        >
          清空历史
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {history.map((item) => (
          <div 
            key={item.id} 
            onClick={() => onSelect(item)}
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-800 line-clamp-1 group-hover:text-blue-600 transition">
                    {item.title}
                </h3>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded">
                    {item.timezone.split('/')[1]}
                </span>
            </div>
            
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span>{new Date(item.startDate).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-500" />
                <span className="line-clamp-1">{item.location}</span>
              </div>
              {item.attendees.length > 0 && (
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-green-500" />
                  <span>{item.attendees.length} 人受邀</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
