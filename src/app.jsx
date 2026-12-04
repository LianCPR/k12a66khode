import { useState, useRef, useEffect } from 'react';
import TabBar, { tabs } from './tabbar';
import ChatInput from './chatinput';
import './app.css';

const seed = [
  { id: 1, role: 'ai', text: 'Chào bạn! Mình là Claude. Hôm nay mình giúp gì được cho bạn?' },
  { id: 2, role: 'user', text: 'Làm giúp mình giao diện giống iOS 27 nhé.' },
  { id: 3, role: 'ai', text: 'Được chứ. Giao diện này có tab bar kính kéo được, thanh nhập kiểu viên thuốc và lớp mờ dần ở đáy màn hình. Bạn thử cuộn lên xuống để thấy chữ tan dần phía sau thanh nhập.' },
  { id: 4, role: 'user', text: 'Nhìn sang quá!' },
  { id: 5, role: 'ai', text: 'Cảm ơn bạn. Thử giữ và kéo viên chọn ở tab bar: viên sẽ biến thành thấu kính, khúc xạ và tán sắc ánh sáng. Thanh trượt trên cùng chỉnh từ Clear sang Tinted.' },
];

export default function App() {
  const [tab, setTab] = useState(0);
  const [t, setT] = useState(0.5); // 0 = Clear, 1 = Tinted
  const [messages, setMessages] = useState(seed);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, tab]);

  const send = (text) =>
    setMessages((m) => [...m, { id: Date.now(), role: 'user', text }]);

  return (
    <div className="app">
      <input
        className="glass-slider"
        type="range" min="0" max="1" step="0.01"
        value={t}
        onChange={(e) => setT(+e.target.value)}
      />

      <main className="content">
        {tab === 0 ? (
          <>
            {messages.map((m) => (
              <p key={m.id} className={`msg ${m.role}`}>{m.text}</p>
            ))}
            <div ref={endRef} />
          </>
        ) : (
          <h1 className="page-title">{tabs[tab].label}</h1>
        )}
      </main>

      <div className={`blur-zone ${tab === 0 ? 'tall' : 'short'}`}>
        <div className="blur b1" />
        <div className="blur b2" />
        <div className="blur b3" />
        <div className="blur-tint" />
      </div>

      {tab === 0 && <ChatInput onSend={send} />}
      <TabBar active={tab} onChange={setTab} t={t} />
    </div>
  );
}
