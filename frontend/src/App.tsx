import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import RoomView from './components/RoomView';

function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <header className="bg-slate-800 border-b border-slate-700 py-4 px-6 fixed w-full top-0 z-50">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
          AI 비대면 심리상담 프로토타입
        </h1>
      </header>
      
      <main className="flex-1 mt-16 p-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/room/:roomId" element={<RoomView />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
