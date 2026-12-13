'use client';

import Image from 'next/image';
import { useState, useEffect, useRef, type FormEvent } from 'react';
import { wedding as w } from './wedding';

const links = [['invitation','Thiệp mời'],['story','Câu chuyện'],['schedule','Lịch trình'],['venue','Địa điểm'],['album','Album']];
const img = (name: string) => `/wedding/${name}.webp`;

export default function Home() {
  const [menu, setMenu] = useState(false);
  const [attending, setAttending] = useState('yes');
  const [notice, setNotice] = useState('');
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const close = () => setMenu(false); window.addEventListener('hashchange', close); return () => window.removeEventListener('hashchange', close); }, []);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') || '').trim();
    if (!name) {setNotice('Vui lòng nhập họ và tên.'); return;}
    try {
      localStorage.setItem('wedding-rsvp-demo', JSON.stringify({name, attending, guests: attending === 'yes' ? Number(data.get('guests')) : 0, message: String(data.get('message') || '')}));
      setNotice('Đã lưu bản thử nghiệm trên thiết bị này. Phản hồi chưa được gửi đến cô dâu chú rể.');
    } catch {setNotice('Không thể lưu phản hồi trên trình duyệt này.');}
  }
  function openPhoto(index: number) {setActive(index); dialog.current?.showModal();}
  return (
    <>
      <header className="site-header">
        <a href="#invitation" className="monogram" aria-label="Về đầu trang">{w.initials}</a>
        <button className="menu-toggle" aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>{menu ? 'Đóng ✕' : 'Menu ☰'}</button>
        <nav id="navigation" className={menu ? 'open' : ''} aria-label="Điều hướng chính">
          {links.map(([id,label]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}
          <a className="nav-cta" href="#rsvp" onClick={() => setMenu(false)}>Xác nhận tham dự</a>
        </nav>
      </header>
      <main>
        <section id="invitation" className="hero">
          <div className="hero-photo"><Image src={img('hero')} alt="Ảnh cưới minh họa" fill sizes="(max-width: 700px) 100vw, 65vw" priority /></div>
          <div className="hero-copy"><p className="eyebrow">THE WEDDING OF</p><p className="script">Save the date</p><h1>{w.groom} <i>&amp;</i> {w.bride}</h1><p className="date"><span />{w.date}<span /></p><p className="hero-note">Trân trọng kính mời bạn đến chung vui cùng chúng tôi.</p><a className="button light" href="#rsvp">Xác nhận tham dự <span>→</span></a></div>
          <a className="scroll-link" href="#story">KHÁM PHÁ <span>↓</span></a>
        </section>
        <section id="story" className="section story wrap"><div><p className="eyebrow">01 — OUR STORY</p><h2>Câu chuyện<br/>của chúng tôi</h2><p className="body-copy">{w.story}</p><div className="signature">{w.groom} &amp; {w.bride}</div></div><div className="story-pictures"><div className="story-main"><Image src={img('story')} alt="Cặp đôi bên nhau, ảnh minh họa" fill sizes="(max-width: 700px) 85vw, 45vw" /></div><div className="story-small"><Image src={img('portrait')} alt="Chân dung cặp đôi minh họa" fill sizes="200px" /></div></div></section>
        <section id="schedule" className="section schedule"><div className="wrap centered"><p className="eyebrow">02 — THE CELEBRATION</p><h2>Lịch trình hôn lễ</h2><p className="muted">Một ngày đặc biệt, những khoảnh khắc đáng nhớ.</p><div className="event-grid">{w.schedule.map((event,i) => <article className="event" key={event.title}><span className="event-index">0{i+1}</span><div><p className="event-time">{event.time}</p><h3>{event.title}</h3><p className="muted">{w.date}</p><p>{event.description}</p></div></article>)}</div></div></section>
        <section id="venue" className="section wrap venue"><div><p className="eyebrow">03 — THE LOCATION</p><h2>Nơi diễn ra<br/>hôn lễ</h2><h3>{w.venue.name}</h3><p className="body-copy">{w.venue.address}</p>{w.venue.mapUrl ? <a className="button outline" href={w.venue.mapUrl} target="_blank" rel="noopener noreferrer">Xem bản đồ →</a> : <p className="muted">Bản đồ sẽ có khi địa điểm được xác nhận.</p>}</div><div className="venue-photo"><Image src={img('venue')} alt="Không gian tổ chức tiệc cưới minh họa" fill sizes="(max-width: 700px) 100vw, 55vw" /></div></section>
        <section id="album" className="section album"><div className="wrap"><p className="eyebrow">04 — OUR MOMENTS</p><h2>Những khoảnh khắc</h2><div className="gallery">{w.album.map((name,i) => <button key={name} aria-label={`Mở ảnh ${i+1}`} onClick={() => openPhoto(i)}><Image src={img(name)} alt={`Ảnh cưới minh họa ${i+1}`} fill sizes="(max-width: 700px) 45vw, 25vw" /></button>)}</div></div></section>
        <section id="rsvp" className="section rsvp"><div className="wrap rsvp-grid"><div><p className="eyebrow">05 — RSVP</p><h2>Bạn sẽ đến<br/>chung vui cùng<br/>chúng tôi chứ?</h2><p className="body-copy">Sự hiện diện của bạn là niềm vui lớn trong ngày đặc biệt này.</p><p className="demo-note">Biểu mẫu thử nghiệm · Chưa kết nối hệ thống nhận phản hồi.</p></div><form onSubmit={submit}><label htmlFor="name">Họ và tên *</label><input id="name" name="name" autoComplete="name" placeholder="Nhập họ và tên" required maxLength={100}/><fieldset><legend>Bạn sẽ tham dự? *</legend><label className="radio"><input type="radio" name="attending" value="yes" checked={attending==='yes'} onChange={() => setAttending('yes')}/> Sẽ tham dự</label><label className="radio"><input type="radio" name="attending" value="no" checked={attending==='no'} onChange={() => setAttending('no')}/> Rất tiếc, không thể tham dự</label></fieldset>{attending==='yes' && <><label htmlFor="guests">Số lượng người tham dự *</label><select id="guests" name="guests" defaultValue="1">{[1,2,3,4,5].map(n => <option key={n} value={n}>{n} người</option>)}</select></>}<label htmlFor="message">Lời chúc (không bắt buộc)</label><textarea id="message" name="message" rows={3} maxLength={500} placeholder="Gửi lời chúc của bạn…"/><button className="button" type="submit">Lưu xác nhận thử nghiệm →</button><p className="form-status" role="status">{notice}</p></form></div></section>
        {w.gift.qrImage && <section className="section wrap gift"><div><p className="eyebrow">WEDDING GIFT</p><h2>Quà mừng</h2><p>{w.gift.bank} · {w.gift.account} · {w.gift.holder}</p></div><Image src={w.gift.qrImage} alt="Mã QR mừng cưới" width={140} height={140}/></section>}
      </main>
      <footer><a href="#invitation" className="monogram">{w.initials}</a><p>Cảm ơn bạn đã đồng hành cùng chúng tôi.</p><a href="#invitation" aria-label="Về đầu trang">↑</a></footer>
      <dialog ref={dialog} className="lightbox" onClick={e => {if(e.target===e.currentTarget) dialog.current?.close();}} onKeyDown={e => {if(e.key==='ArrowRight') setActive((active+1)%w.album.length); if(e.key==='ArrowLeft') setActive((active+w.album.length-1)%w.album.length);}}><button className="close" onClick={() => dialog.current?.close()} aria-label="Đóng ảnh">✕</button><div className="lightbox-photo"><Image src={img(w.album[active])} alt={`Ảnh cưới ${active+1}`} fill sizes="85vw"/></div><div className="lightbox-controls"><button onClick={() => setActive((active+w.album.length-1)%w.album.length)} aria-label="Ảnh trước">←</button><span>{active+1} / {w.album.length}</span><button onClick={() => setActive((active+1)%w.album.length)} aria-label="Ảnh sau">→</button></div></dialog>
    </>
  );
}
