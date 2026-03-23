import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Plus, Users, ArrowRight } from 'lucide-react';

interface Room {
  id: string;
  name: string;
}

const Home: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [newRoomName, setNewRoomName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:8080/api/rooms')
      .then(res => res.json())
      .then(data => setRooms(data))
      .catch(err => console.error("Failed to fetch rooms", err));
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    try {
      const res = await fetch(`http://localhost:8080/api/rooms?name=${encodeURIComponent(newRoomName)}`, {
        method: 'POST'
      });
      const room = await res.json();
      setRooms([...rooms, room]);
      setNewRoomName('');
    } catch (err) {
      console.error(err);
    }
  };

  const joinRoom = (roomId: string) => {
    navigate(`/room/${roomId}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-4 mb-12">
        <h2 className="text-4xl font-extrabold tracking-tight">상담을 시작하세요</h2>
        <p className="text-slate-400 text-lg">AI가 실시간으로 기록하고 분석하는 스마트 원격 상담 솔루션</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700/50 hover:border-slate-600 transition-colors">
          <div className="flex items-center gap-3 mb-6 text-blue-400">
            <Plus className="w-6 h-6" />
            <h3 className="text-xl font-bold text-white">새 상담방 개설</h3>
          </div>
          <form onSubmit={handleCreateRoom} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="상담방 이름을 입력하세요"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={!newRoomName.trim()}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition-all flex justify-center items-center gap-2"
            >
              개설하기
            </button>
          </form>
        </div>

        <div className="bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700/50 hover:border-slate-600 transition-colors">
          <div className="flex items-center gap-3 mb-6 text-indigo-400">
            <Users className="w-6 h-6" />
            <h3 className="text-xl font-bold text-white">참여 가능한 상담방</h3>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {rooms.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                개설된 상담방이 없습니다.
              </div>
            ) : (
              rooms.map((room) => (
                <div
                  key={room.id}
                  onClick={() => joinRoom(room.id)}
                  className="flex items-center justify-between p-4 bg-slate-700/30 hover:bg-slate-700 rounded-xl cursor-pointer group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-500/20 p-2 rounded-lg">
                      <Video className="w-5 h-5 text-indigo-400" />
                    </div>
                    <span className="font-medium">{room.name}</span>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors group-hover:translate-x-1" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
