import { useState } from 'react';
import { Coins, FileText, PackageOpen } from 'lucide-react';

import { OriginalText } from './OriginalText';

const steps = [
  { label: '一笔交易', icon: Coins, readout: '联网后台 · 记录每一笔交易', detail: '纸币 / 硬币 / 手机扫码' },
  { label: '八瓶落水', icon: PackageOpen, readout: '七号货道 · 八瓶水全部掉出', detail: '一次异常的出货' },
  { label: '一条故障', icon: FileText, readout: '后台记录 · 七号货道电机超时', detail: '表象之下，另有原因' },
];
function Bottle({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 22 52" fill="none" aria-hidden="true"><path d="M8 3h6v7l4 6v29a3 3 0 01-3 3H7a3 3 0 01-3-3V16l4-6V3Z" fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeWidth="1" /><path d="M8 6h6M5 20h12M5 25h12M5 36h12M5 41h12M8 16v24" stroke="currentColor" strokeWidth=".7" opacity=".6" /><path d="M7 1h8v4H7z" fill="currentColor" fillOpacity=".5" /></svg>;
}
export function MachineStudy() {
  const [step, setStep] = useState(0);
  const ActiveIcon = steps[step].icon;
  return <div className="machine-study">
    <div className="machine-visual-column">
      <div className="machine-visual" id="machine-visual" role="tabpanel" aria-label={steps[step].label} data-step={step}>
        <div className="machine-topline"><span>饮立方</span><span>CONNECTED</span></div>
        <div className="machine-window">
          {[0, 1, 2].map(row => <div className={`machine-shelf ${row === 2 ? 'lane-seven' : ''}`} key={row}><div className="shelf-bottles">{[0, 1, 2, 3].map(column => <Bottle key={`${step}-${column}`} className={`machine-bottle bottle-${column}`} />)}</div><div className="shelf-base"><span>{row === 2 ? '07' : `0${row + 1}`}</span><span className="coil-line" /></div></div>)}
          <div className="machine-side-panel"><span className="machine-screen">{step === 2 ? 'E07' : '¥ 2'}</span><span className="coin-slot" /><span className={`coin-indicator ${step === 0 ? 'active' : ''}`} /><span className="machine-qr"><i /><i /><i /><i /></span></div>
        </div>
        <div className="machine-output"><span className="output-label">取货口</span><div className="output-bottles">{Array.from({ length: step === 1 ? 8 : 1 }, (_, i) => <Bottle key={`${step}-${i}`} className="fallen-bottle" />)}</div></div>
        <div className="machine-feet"><i /><i /></div>
        {step === 2 && <div className="machine-receipt"><FileText size={15} /><span>七号货道电机超时</span></div>}
      </div>
      <div className="machine-tabs" role="tablist" aria-label="售货机叙事关系">{steps.map((item, i) => <button key={item.label} role="tab" id={`machine-tab-${i}`} aria-selected={step === i} aria-controls="machine-visual" tabIndex={step === i ? 0 : -1} className={step === i ? 'active' : ''} onClick={() => setStep(i)} onKeyDown={event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault(); const next = (i + (event.key === 'ArrowRight' ? 1 : 2)) % 3; setStep(next); document.getElementById(`machine-tab-${next}`)?.focus();
        }
      }}><item.icon size={14} /><span>{item.label}</span></button>)}</div>
      <div className="machine-readout" aria-live="polite"><ActiveIcon size={15} /><div><p>{steps[step].readout}</p><span>{steps[step].detail}</span></div></div>
      <p className="illustration-note">叙事关系示意 · 点击切换，不是设备操作图</p>
    </div>
    <div className="machine-copy">
      <article><span className="machine-copy-number">01 / 联网</span><OriginalText index={30} /></article>
      <article><span className="machine-copy-number">02 / 机械</span><OriginalText index={31} /></article>
      <article className="case-note"><span className="machine-copy-number">03 / 本案</span><OriginalText index={32} /></article>
      
    </div>
  </div>;
}
