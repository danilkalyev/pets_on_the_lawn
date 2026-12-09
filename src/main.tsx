import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Pet, type PetState, type Action } from './model';
import { PetStorage } from './storage';
import './style.css';
import { PixelWorld, PixelIcon } from './PixelWorld';

const storage = new PetStorage();
const actions: {id: Action; icon: string; label: string; hint: string}[] = [
  {id:'feed',icon:'🍎',label:'Покормить',hint:'−1 монета'},
  {id:'play',icon:'⚽',label:'Поиграть',hint:'радость +'},
  {id:'rest',icon:'☾',label:'Отдохнуть',hint:'энергия +'},
  {id:'explore',icon:'✦',label:'Прогулка',hint:'+2 монеты'},
];

function PetStats({pet}: {pet: PetState}) {
  const stats = [{label:'Сытость',value:pet.hunger,icon:'🍎'},{label:'Радость',value:pet.joy,icon:'♥'},{label:'Энергия',value:pet.energy,icon:'ϟ'}];
  return <><div className="stats">{stats.map(stat => <div className="stat" key={stat.label}><div><span>{stat.icon} {stat.label}</span><b>{stat.value}%</b></div><div className="track" role="meter" aria-label={stat.label} aria-valuenow={stat.value} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${stat.value}%`}}/></div></div>)}</div><div className="coins"><span>✦ Монетки</span><b>{pet.coins}</b></div></>;
}

function App() {
  const [pet,setPet] = useState<PetState | null>(null);
  const [loading,setLoading] = useState(true);
  const [failed,setFailed] = useState(false);
  const [message,setMessage] = useState('Здесь начинается ваша маленькая история.');
  const [name,setName] = useState('');
  const [action,setAction] = useState<Action | null>(null);
  async function load() {
    setLoading(true); setFailed(false);
    try { const saved = await storage.load(); if(saved) { const model = new Pet(saved); model.advance(); setPet({...model.state}); setMessage('С возвращением! Питомец тебя ждал.'); } }
    catch(error) { setFailed(true); setMessage(error instanceof Error ? error.message : 'Не удалось загрузить игру.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  useEffect(() => { if(!action) return; const timer = setTimeout(() => setAction(null),1600); return () => clearTimeout(timer); },[action]);
  function commit(next: PetState, text: string) { setPet({...next}); try { storage.save(next); setMessage(text); } catch { setMessage('Не удалось сохранить игру. Проверь доступ к хранилищу браузера.'); } }
  function act(id: Action) { if(!pet) return; const model = new Pet({...pet}); const text = model.act(id); commit(model.state,text); setAction(id); }
  if(loading) return <div className="loading" role="status">✦ Знакомимся с твоим питомцем...</div>;
  return <main className="shell"><header><div className="brand"><span className="brand-icon">✿</span><div><b>ПИКСЕЛЬНЫЙ ДРУГ</b><small>твой маленький мир</small></div></div><span className="header-tag">МЕСТО ДЛЯ ТЕБЯ ♡</span></header>
    <section className="intro"><div><span className="eyebrow">✦ МАЛЕНЬКИЕ РАДОСТИ КАЖДЫЙ ДЕНЬ</span><h1>Привет, друг<span>!</span></h1><p>Заботься о питомце, играй и находи радость в мелочах.</p></div><div className="day">✳ <span>ХОРОШИЙ ДЕНЬ<br/><b>быть вместе</b></span></div></section>
    <div className="layout"><section className="game-card"><div className="card-head"><div><span className="online">●</span> НАША ПОЛЯНКА</div><span>✦ ТИХОЕ МЕСТЕЧКО</span></div>
      <PixelWorld name={pet?.name ?? 'ТВОЙ ДРУГ'} action={action}/><div className="message" aria-live="polite"><span>✦</span><p>{message}</p></div>
      <div className="actions">{actions.map(a => <button key={a.id} disabled={!pet || failed} onClick={() => act(a.id)}><span><PixelIcon kind={a.id}/></span><b>{a.label}</b><small>{a.hint}</small></button>)}</div></section>
      <aside><section className="panel"><div className="panel-title"><div><span className="eyebrow">ТВОЙ МАЛЫШ</span><h2>{pet?.name ?? 'Новый друг'}</h2></div><div className="avatar"><PixelIcon kind="pet"/></div></div><p className="muted">{pet ? 'Так здорово быть вместе!' : 'Давайте познакомимся!'}</p>
      {failed ? <button className="create-btn" onClick={() => {const url = new URL(location.href); url.searchParams.delete('fail'); history.replaceState(null,'',url); void load();}}>Повторить загрузку</button> : pet ? <PetStats pet={pet}/> : <form onSubmit={event => {event.preventDefault(); const trimmed = name.trim(); if(!trimmed || trimmed.length > 20) {setMessage('Введи имя: от 1 до 20 символов, не только пробелы.');return;} commit(Pet.create(trimmed).state,`Привет, ${trimmed}! Рады знакомству.`);}}><label htmlFor="pet-name">Как назовём питомца?</label><input id="pet-name" value={name} onChange={event => setName(event.target.value)} maxLength={20} required placeholder="Например, Пиксель"/><button className="create-btn">Подружиться ♡</button></form>}</section>
      <section className="note"><span>✷</span><div><b>Немного заботы</b><p>Питомцу нужны еда, игры и отдых. Заглядывай почаще!</p></div></section><p className="footnote">СДЕЛАНО С ЛЮБОВЬЮ ♡</p></aside>
    </div></main>;
}
createRoot(document.getElementById('app')!).render(<App/>);

