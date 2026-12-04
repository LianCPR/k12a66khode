import { useState } from 'react';
import { Plus, Mic, AudioLines, ArrowUp } from 'lucide-react';
import GlassLayer from './GlassLayer';
import './chatinput.css';

export default function ChatInput({ onSend }) {
  const [value, setValue] = useState('');
  const submit = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue('');
  };

  return (
    <div className="input-wrap">
      <GlassLayer
        radius={999} bezel={16} thickness={26} blur={3}
        tint={0.1} specular={0.9} saturate={1.6}
      />
      <div className="input-row">
        <button className="circle"><Plus size={22} /></button>
        <input
          placeholder="Reply to Claude"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <button className="circle"><Mic size={20} /></button>
        <button className="circle dark" onClick={submit}>
          {value.trim() ? <ArrowUp size={22} /> : <AudioLines size={22} />}
        </button>
      </div>
    </div>
  );
}
