import React, { useState, useEffect, useRef } from 'react';
import { Power, Volume2, Cat, Globe, ChevronDown } from 'lucide-react';

export default function CatCommunicator() {
  const [systemState, setSystemState] = useState('IDLE'); 
  const [currentLang, setCurrentLang] = useState('en');
  const [showLangMenu, setShowLangMenu] = useState(false);
  
  const [detectedResult, setDetectedResult] = useState(null); 
  const [audioData, setAudioData] = useState({ vol: 0, dominantFreq: 0 });
  
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const animationRef = useRef(null);
  const lastDetectionTime = useRef(0);
  const sampleRateRef = useRef(44100);
  const currentLangRef = useRef('en');

  useEffect(() => {
    currentLangRef.current = currentLang;
  }, [currentLang]);

  const LANGUAGES = {
    en: { label: 'English', flag: '🇺🇸' },
    zh: { label: '中文', flag: '🇨🇳' },
    ja: { label: '日本語', flag: '🇯🇵' },
    ko: { label: '한국어', flag: '🇰🇷' },
    fr: { label: 'Français', flag: '🇫🇷' },
    it: { label: 'Italiano', flag: '🇮🇹' },
    de: { label: 'Deutsch', flag: '🇩🇪' }
  };

  const UI_TEXT = {
    en: { title: "FELINE INTERFACE", subtitle: "Bio-Acoustic Translation System", init: "INITIATE SYSTEM", listening: "LISTENING FOR VOCALS...", mic_error: "Mic Access Required" },
    zh: { title: "猫语通讯接口", subtitle: "生物声学翻译系统", init: "启动系统", listening: "正在监听猫语...", mic_error: "需要麦克风权限" },
    ja: { title: "猫語インターフェース", subtitle: "生体音響翻訳システム", init: "システム起動", listening: "猫の声を聴取中...", mic_error: "マイク権限が必要です" },
    ko: { title: "고양이 인터페이스", subtitle: "생체 음향 번역 시스템", init: "시스템 시작", listening: "고양이 소리 감지 중...", mic_error: "마이크 권한 필요" },
    fr: { title: "INTERFACE FÉLINE", subtitle: "Système de Traduction Bio-Acoustique", init: "INITIALISER", listening: "ÉCOUTE EN COURS...", mic_error: "Accès micro requis" },
    it: { title: "INTERFACCIA FELINA", subtitle: "Sistema di Traduzione Bioacustica", init: "AVVIA SISTEMA", listening: "IN ASCOLTO...", mic_error: "Accesso microfono richiesto" },
    de: { title: "KATZEN-INTERFACE", subtitle: "Bioakustisches Übersetzungssystem", init: "SYSTEM STARTEN", listening: "HÖRE ZU...", mic_error: "Mikrofonzugriff erforderlich" }
  };

  const CAT_DB = [
    { 
      id: 'purr', 
      icon: '😴', 
      freqRange: [20, 250], 
      color: 'text-emerald-400',
      names: { en: "Purr (Rumble)", zh: "呼噜 (治愈震动)", ja: "ゴロゴロ", ko: "골골송", fr: "Ronronnement", it: "Fusa", de: "Schnurren" },
      meanings: {
        en: ["My vibration frequency is healing you.", "Keep doing exactly that, human.", "System status: Perfect contentment.", "I am charging my energy."],
        zh: ["我的震动正在治愈你，不用谢。", "手别停，就这样摸。", "系统状态：极度舒适。", "本喵正在充电中。"],
        ja: ["私の振動があなたを癒しています。", "そのまま撫で続けて。", "システム状態：完璧。", "エネルギー充填中。"],
        ko: ["내 진동이 너를 치유하고 있다.", "계속 쓰다듬어라, 인간.", "시스템 상태: 완벽한 만족.", "에너지 충전 중."],
        fr: ["Ma vibration vous guérit.", "Continuez exactement comme ça.", "Statut du système : Satisfaction parfaite.", "Je recharge mon énergie."],
        it: ["La mia vibrazione ti sta guarendo.", "Continua così, umano.", "Stato del sistema: Perfetta soddisfazione.", "Sto caricando la mia energia."],
        de: ["Meine Vibration heilt dich.", "Mach genau so weiter, Mensch.", "Systemstatus: Perfekte Zufriedenheit.", "Ich lade meine Energie auf."]
      }
    },
    { 
      id: 'meow', 
      icon: '🐱', 
      freqRange: [250, 800], 
      color: 'text-amber-400',
      names: { en: "Standard Meow", zh: "喵 (常规通讯)", ja: "ニャー", ko: "야옹", fr: "Miaou", it: "Miao", de: "Miau" },
      meanings: {
        en: ["Attention! Look at me now.", "The food bowl is unacceptably empty.", "Open this door immediately.", "I require entertainment, peasant."],
        zh: ["注意！立刻看着我！", "碗空了，你想饿死朕吗？", "把这扇门打开，现在！", "朕无聊了，快来取悦我。"],
        ja: ["注目！私を見て。", "餌皿が空っぽだぞ。", "このドアを今すぐ開けろ。", "退屈だ、遊べ。"],
        ko: ["주목! 나를 봐라.", "밥그릇이 비었다. 용납할 수 없다.", "당장 이 문을 열어라.", "심심하다, 놀아줘라."],
        fr: ["Attention ! Regardez-moi.", "Le bol est inacceptablement vide.", "Ouvrez cette porte immédiatement.", "J'ai besoin de divertissement."],
        it: ["Attenzione! Guardami ora.", "La ciotola è vuota.", "Apri questa porta immediatamente.", "Ho bisogno di divertimento."],
        de: ["Achtung! Schau mich an.", "Der Futternapf ist leer.", "Öffne diese Tür sofort.", "Ich brauche Unterhaltung."]
      }
    },
    { 
      id: 'chirp', 
      icon: '🐦', 
      freqRange: [800, 1500], 
      color: 'text-cyan-400',
      names: { en: "Chirp / Trill", zh: "咔咔 (狩猎/兴奋)", ja: "カカカ", ko: "채터링", fr: "Piaillement", it: "Trillo", de: "Zirpen" },
      meanings: {
        en: ["Target acquired! Need assistance.", "I see a bird! Frustration levels rising.", "Follow me, quick!", "Hello! I am happy to see you!"],
        zh: ["发现目标！请求支援。", "有鸟！可恶，抓不到！", "快跟我来，有好东西！", "嗨！见到你真高兴！"],
        ja: ["ターゲット確認！援護を求む。", "鳥だ！捕まえたい！", "ついて来て、早く！", "やあ！会えて嬉しいよ！"],
        ko: ["목표 포착! 지원 바람.", "새가 보인다! 잡고 싶어!", "빨리 따라와!", "안녕! 만나서 반가워!"],
        fr: ["Cible acquise ! Besoin d'aide.", "Je vois un oiseau !", "Suivez-moi, vite !", "Bonjour ! Ravi de vous voir !"],
        it: ["Bersaglio acquisito! Serve aiuto.", "Vedo un uccello!", "Seguimi, presto!", "Ciao! Felice di vederti!"],
        de: ["Ziel erfasst! Brauche Hilfe.", "Ich sehe einen Vogel!", "Folg mir, schnell!", "Hallo! Schön dich zu sehen!"]
      }
    },
    { 
      id: 'hiss', 
      icon: '😾', 
      freqRange: [1500, 5000], 
      color: 'text-red-500',
      names: { en: "Hiss / Growl", zh: "哈气 (警告/防御)", ja: "シャー", ko: "하악질", fr: "Feulement", it: "Soffio", de: "Fauchen" },
      meanings: {
        en: ["DANGER DETECTED.", "Back off or bleed.", "My personal space is violated.", "I am genuinely angry."],
        zh: ["检测到威胁。", "退后，否则见血。", "私人领地，禁止入内。", "朕真的生气了。"],
        ja: ["危険検知。", "下がれ、怪我するぞ。", "私の領域を侵すな。", "本気で怒っているぞ。"],
        ko: ["위협 감지.", "물러서라, 다치기 싫으면.", "내 영역을 침범하지 마라.", "나 진짜 화났다."],
        fr: ["DANGER DÉTECTÉ.", "Reculez ou saignez.", "Mon espace est violé.", "Je suis vraiment en colère."],
        it: ["PERICOLO RILEVATO.", "Indietro o sanguini.", "Il mio spazio è violato.", "Sono davvero arrabbiato."],
        de: ["GEFAHR ERKANNT.", "Zurück oder es fließt Blut.", "Mein Bereich wird verletzt.", "Ich bin wirklich wütend."]
      }
    },
  ];

  const toggleSystem = () => {
    if (systemState !== 'IDLE') shutdownSystem();
    else startUpSystem();
  };

  const startUpSystem = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();
      sampleRateRef.current = audioContextRef.current.sampleRate;
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
      analyserRef.current.smoothingTimeConstant = 0.8;
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      sourceRef.current.connect(analyserRef.current);
      setSystemState('LISTENING');
      visualize();
    } catch (err) {
      console.error(err);
      alert(UI_TEXT[currentLangRef.current].mic_error); 
    }
  };

  const shutdownSystem = () => {
    if (sourceRef.current) sourceRef.current.disconnect();
    if (audioContextRef.current) audioContextRef.current.close();
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    setSystemState('IDLE');
    setDetectedResult(null);
    setAudioData({ vol: 0, dominantFreq: 0 });
  };

  const calculateDominantFreq = (data) => {
    let max = 0, index = 0;
    for(let i=2; i<data.length; i++) { 
        if(data[i] > max) { max = data[i]; index = i; }
    }
    if (max < 30) return 0; 
    return index * (sampleRateRef.current / analyserRef.current.fftSize);
  };

  const processAudio = (vol, data) => {
    const now = Date.now();
    const freq = calculateDominantFreq(data);
    setAudioData({ vol, dominantFreq: freq });
    if (vol > 20 && freq > 40 && now - lastDetectionTime.current > 1500) {
        triggerTranslation(freq);
        lastDetectionTime.current = now;
    }
  };

  const triggerTranslation = (freq) => {
    setSystemState('ANALYZING');
    let match = CAT_DB.find(c => freq >= c.freqRange[0] && freq <= c.freqRange[1]);
    if (!match) {
        if (freq < 250) match = CAT_DB[0]; 
        else if (freq > 1500) match = CAT_DB[3]; 
        else if (freq > 800) match = CAT_DB[2]; 
        else match = CAT_DB[1]; 
    }
    
    const activeLang = currentLangRef.current;
    const localizedMeanings = match.meanings[activeLang];
    const randomMsg = localizedMeanings[Math.floor(Math.random() * localizedMeanings.length)];

    setTimeout(() => {
        setDetectedResult({ type: 'MSG', bird: match, msg: randomMsg, freq });
        setSystemState('LISTENING');
    }, 500);
  };

  const visualize = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyserRef.current.getByteFrequencyData(dataArray);
      let sum=0; for(let i=0; i<bufferLength; i++) sum+=dataArray[i];
      const vol = sum/bufferLength;
      processAudio(vol, dataArray);
      ctx.fillStyle = 'rgba(20, 10, 5, 0.2)'; 
      ctx.fillRect(0,0,width,height);
      const barWidth = (width / bufferLength) * 2.5;
      let x = 0;
      const centerY = height / 2;
      for(let i=0; i<bufferLength; i++) {
        const barHeight = dataArray[i] * 1.5;
        const hue = 10 + (i/bufferLength) * 50; 
        const light = 30 + (dataArray[i]/255)*60;
        ctx.fillStyle = `hsl(${hue}, 100%, ${light}%)`;
        ctx.fillRect(x, centerY - barHeight/2, barWidth, barHeight);
        x += barWidth + 1;
      }
    };
    draw();
  };

  useEffect(() => {
    const r = () => { if(canvasRef.current){ canvasRef.current.width=window.innerWidth; canvasRef.current.height=window.innerHeight;}};
    window.addEventListener('resize', r); r();
    return () => window.removeEventListener('resize', r);
  }, []);

  useEffect(() => () => shutdownSystem(), []);

  const t = UI_TEXT[currentLang];

  return (
    <div className="relative min-h-screen bg-[#120805] text-amber-50 font-sans overflow-hidden select-none flex flex-col">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-0" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#120805]/90 via-transparent to-[#120805] z-0 pointer-events-none"></div>

      {/* 修复：提高顶部栏 z-index 到 50，防止被下方内容遮挡 */}
      <div className="relative z-50 p-4 md:p-6 flex justify-between items-start">
        <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl border ${systemState !== 'IDLE' ? 'border-amber-500 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.2)]' : 'border-neutral-800 bg-neutral-900/50'}`}>
                <Cat className="w-8 h-8 text-amber-500" />
            </div>
            <div>
                <h1 className="text-xl md:text-3xl font-black tracking-tighter text-white drop-shadow-xl font-mono">
                    {t.title}
                </h1>
                <p className="text-[10px] text-amber-600 font-bold tracking-widest uppercase">{t.subtitle}</p>
            </div>
        </div>
        
        <div className="flex flex-col items-end gap-2">
            <div className="relative">
                <button 
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-xs hover:border-amber-500/50 transition-colors"
                >
                  <Globe className="w-3 h-3 text-amber-500" />
                  <span>{LANGUAGES[currentLang].label}</span>
                  <ChevronDown className="w-3 h-3 opacity-50" />
                </button>
                {showLangMenu && (
                  <div className="absolute right-0 top-full mt-1 w-32 bg-[#1a0f0a] border border-amber-900/50 rounded-lg overflow-hidden shadow-2xl z-50">
                    {Object.keys(LANGUAGES).map(lang => (
                      <button
                        key={lang}
                        onClick={() => { setCurrentLang(lang); setShowLangMenu(false); }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-amber-900/30 flex items-center gap-2"
                      >
                        <span>{LANGUAGES[lang].flag}</span> {LANGUAGES[lang].label}
                      </button>
                    ))}
                  </div>
                )}
            </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative z-20 p-4">
        {systemState === 'IDLE' && (
            <div className="text-center animate-in fade-in zoom-in duration-700">
                <button 
                    onClick={toggleSystem}
                    className="group relative w-24 h-24 md:w-32 md:h-32 rounded-full bg-[#1a0c08] border-2 border-amber-900 flex items-center justify-center hover:scale-105 transition-all shadow-[0_0_60px_rgba(0,0,0,0.8)]"
                >
                    <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-ping"></div>
                    <Power className="w-10 h-10 md:w-12 md:h-12 text-amber-800 group-hover:text-amber-500 transition-colors" />
                </button>
                <p className="mt-8 text-amber-800 font-mono text-xs tracking-[0.3em] animate-pulse">{t.init}</p>
            </div>
        )}

        {systemState !== 'IDLE' && (
            <div className="w-full max-w-2xl">
                <div className="min-h-[300px] flex flex-col justify-end">
                    {detectedResult?.type === 'MSG' ? (
                        <div className="bg-black/80 backdrop-blur-xl border-l-4 border-amber-500 rounded-r-xl p-6 md:p-8 relative overflow-hidden animate-in slide-in-from-bottom-4 shadow-2xl">
                            <div className="flex items-start gap-6">
                                <div className="text-6xl md:text-7xl filter drop-shadow-lg">{detectedResult.bird.icon}</div>
                                <div className="flex-1">
                                    <h3 className={`font-bold text-xl md:text-2xl mb-1 ${detectedResult.bird.color}`}>
                                        {detectedResult.bird.names[currentLang]}
                                    </h3>
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="px-2 py-0.5 bg-amber-900/30 border border-amber-900/50 rounded text-[10px] text-amber-500 font-mono">
                                            {Math.round(detectedResult.freq)} Hz
                                        </span>
                                        <span className="text-[10px] text-neutral-500">CONFIDENCE: 98%</span>
                                    </div>
                                    <div className="text-xl md:text-3xl text-white font-medium leading-tight">
                                        "{detectedResult.msg}"
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center p-12 opacity-40">
                            <div className="inline-block p-4 rounded-full bg-amber-500/5 mb-4 animate-pulse">
                                <Volume2 className="w-8 h-8 text-amber-500" />
                            </div>
                            <p className="text-amber-500 font-mono text-xs tracking-widest">{t.listening}</p>
                        </div>
                    )}
                </div>
            </div>
        )}
      </div>

      <div className="relative z-20 py-4 text-center border-t border-amber-900/10">
        <div className="text-[10px] text-amber-900/40 font-mono">
           © Yang Su, École Normale Supérieure - PSL | yang.su@ens.fr
        </div>
      </div>
    </div>
  );
}