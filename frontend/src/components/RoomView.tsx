import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWebRTC } from '../hooks/useWebRTC';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { Mic, MicOff, PhoneOff, FileText, CheckCircle2 } from 'lucide-react';

const RoomView: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { localStream, remoteStream, isConnected } = useWebRTC(roomId);
  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const [aiSummary, setAiSummary] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [isSessionEnded, setIsSessionEnded] = useState(false);
  const [editedTranscript, setEditedTranscript] = useState(
    "상담사: 안녕하세요. 일주일 동안 잘 지내셨나요?\n" +
    "내담자: 네, 그런데 회사 일 때문에 너무 스트레스를 받아서 밤에 잠을 잘 못 잤어요...\n" +
    "상담사: 많이 힘드셨겠군요. 불면증 때문에 피로가 더 가중되었을 것 같아요. 어떤 점이 가장 고민이셨나요?\n" +
    "내담자: 해야 할 업무량은 많은데 완벽하게 해내려다 보니 자꾸 야근을 하게 되고, 결국 번아웃이 온 것 같아요.\n" +
    "상담사: 혼자서 모든 걸 책임지고 완벽히 해내려는 강박을 잠시 내려놓고, 충분한 휴식과 수면을 취하는 연습이 필요합니다. 이번 주말에는 스마트폰 전원을 끄고 온전히 나만을 위한 휴식을 가져보시면 어떨까요?"
  );

  useEffect(() => {
    if (transcript) setEditedTranscript(transcript);
  }, [transcript]);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const endSession = async () => {
    stopListening();
    try {
      const res = await fetch('http://localhost:8080/api/counseling/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, transcript: editedTranscript })
      });
      const data = await res.json();
      setAiSummary(data.summary);
      setAiFeedback(data.aiFeedback);
      setIsSessionEnded(true);
    } catch (err) {
      console.error(err);
    }
  };

  if (isSessionEnded) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in slide-in-from-bottom-8 duration-700">
        <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-xl space-y-6">
          <div className="flex items-center gap-3 text-green-400 pb-4 border-b border-slate-700">
            <CheckCircle2 className="w-8 h-8" />
            <h2 className="text-2xl font-bold text-white">상담이 종료되었습니다</h2>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
              <FileText className="w-5 h-5" /> AI 요약
            </h3>
            <div className="bg-slate-900 p-4 rounded-xl text-slate-300 leading-relaxed border border-slate-800">
              {aiSummary}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-purple-400 flex items-center gap-2">
              <FileText className="w-5 h-5" /> AI 상담 제안 (피드백)
            </h3>
            <div className="bg-slate-900 p-4 rounded-xl text-slate-300 leading-relaxed border border-slate-800">
              {aiFeedback}
            </div>
          </div>

          <button onClick={() => navigate('/')} className="mt-8 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-xl transition-all w-full">
            홈으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* Video Area */}
      <div className="lg:col-span-2 space-y-4 flex flex-col">
        <div className="flex-1 bg-slate-800 rounded-2xl overflow-hidden relative border border-slate-700 shadow-lg">
          {remoteStream ? (
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
          ) : isConnected ? (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-lg font-semibold">
              ✅ 상대방과 연결되었습니다 (상대방 카메라 없음)
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500">
              상대방을 기다리는 중...
            </div>
          )}
          <div className="absolute bottom-4 right-4 w-48 h-36 bg-slate-900 rounded-xl overflow-hidden border-2 border-slate-600 shadow-2xl flex items-center justify-center">
            {localStream ? (
              <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            ) : (
              <span className="text-slate-500 text-xs text-center px-2">내 카메라/마이크 없음<br/>(스트림 전송 불가)</span>
            )}
          </div>
        </div>
        {/* Controls */}
        <div className="bg-slate-800 p-4 rounded-2xl flex justify-center gap-4 border border-slate-700">
          <button 
            onClick={isListening ? stopListening : startListening}
            className={`p-4 rounded-full transition-all flex items-center gap-2 font-medium ${isListening ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
          >
            {isListening ? <><Mic className="w-5 h-5" /> 듣는 중...</> : <><MicOff className="w-5 h-5" /> STT 시작</>}
          </button>
          
          <button 
            onClick={endSession}
            className="p-4 rounded-full bg-red-600 hover:bg-red-500 text-white transition-all shadow-lg shadow-red-500/30 font-medium flex items-center gap-2"
          >
            <PhoneOff className="w-5 h-5" /> 상담 종료 및 분석
          </button>
        </div>
      </div>

      {/* Transcript Area */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 flex flex-col shadow-xl">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-400" /> 실시간 스크립트 (테스트용 입력 가능)
        </h3>
        <textarea
          className="flex-1 bg-slate-900 rounded-xl p-4 text-slate-300 text-sm leading-relaxed border border-slate-700 shadow-inner resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={editedTranscript}
          onChange={(e) => setEditedTranscript(e.target.value)}
          placeholder="STT 시작 시 이곳에 음성이 기록됩니다...\n또는 여기에 직접 원하시는 상담 문구를 복사/붙여넣기 하거나 타이핑하여 바로 [상담 종료 및 분석] 버튼을 눌러보세요!"
        />
      </div>
    </div>
  );
};

export default RoomView;
