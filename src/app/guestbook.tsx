'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { wedding } from './wedding';
import { NAME_LIMIT, MESSAGE_LIMIT, type Wish } from './wish-types';

export default function Guestbook() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(6);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/wishes', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json() as { wishes: Wish[] };
        setWishes(data.wishes);
      } catch {
        if (!controller.signal.aborted) setLoadError('Chưa thể tải lời chúc. Vui lòng thử lại.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function refresh() {
    setLoading(true);
    setLoadError('');
    try {
      const response = await fetch('/api/wishes', { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const data = await response.json() as { wishes: Wish[] };
      setWishes(data.wishes);
    } catch {
      setLoadError('Chưa thể tải lời chúc. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || loading) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get('name') || '').trim();
    const message = String(fields.get('message') || '').trim();
    setNotice('');
    setFailed(false);
    if (!name || !message) {
      setFailed(true);
      setNotice('Vui lòng nhập tên và lời chúc.');
      return;
    }
    setSending(true);
    try {
      const response = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message }),
      });
      const data = await response.json() as { wish?: Wish; error?: string };
      if (!response.ok || !data.wish) throw new Error(data.error || 'Chưa gửi được lời chúc.');
      const wish = data.wish;
      setWishes(previous => [wish, ...previous.filter(item => item.id !== wish.id)]);
      form.reset();
      setNotice('Cảm ơn bạn đã gửi lời chúc đến chúng mình!');
      setLoadError('');
    } catch (error) {
      setFailed(true);
      setNotice(error instanceof Error ? error.message : 'Chưa gửi được lời chúc. Vui lòng thử lại.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="wishes" className="section guestbook">
      <div className="wrap">
        <div className="centered guestbook-intro">
          <p className="eyebrow">05 — GUESTBOOK</p>
          <h2>Gửi lời chúc đến chúng mình</h2>
          <p className="muted">Mỗi lời chúc của bạn là một kỷ niệm đẹp mà {wedding.groom} &amp; {wedding.bride} sẽ luôn trân trọng.</p>
        </div>
        <div className="guestbook-grid">
          <form className="wish-form" onSubmit={submit}>
            <p className="eyebrow">A LITTLE NOTE</p>
            <h3>Đôi lời gửi gắm</h3>
            <label htmlFor="wish-name">Tên của bạn *</label>
            <input id="wish-name" name="name" autoComplete="name" placeholder="Nhập tên của bạn" required maxLength={NAME_LIMIT} disabled={sending}/>
            <label htmlFor="wish-message">Lời chúc *</label>
            <textarea id="wish-message" name="message" rows={5} placeholder="Viết lời chúc dành cho hai chúng mình…" required maxLength={MESSAGE_LIMIT} disabled={sending}/>
            <p className="wish-privacy">Tên và lời chúc sẽ được hiển thị công khai trên trang này.</p>
            <button className="button" type="submit" disabled={sending || loading}>{sending ? 'Đang gửi…' : 'Gửi lời chúc'} <span aria-hidden="true">→</span></button>
            <p className={failed ? 'form-status wish-error' : 'form-status'} role="status">{notice}</p>
          </form>
          <div className="wish-wall" aria-busy={loading}>
            <div className="wish-wall-header">
              <div><p className="eyebrow">WORDS OF LOVE</p><h3>Lời chúc từ mọi người</h3><p className="muted wish-count">{wishes.length} lời chúc</p></div>
              <button className="wish-refresh" type="button" onClick={refresh} disabled={loading || sending}>Làm mới ↻</button>
            </div>
            {loadError && <p className="wish-error" role="status">{loadError}</p>}
            {loading && wishes.length === 0 && <p className="wish-empty">Đang tải lời chúc…</p>}
            {!loading && !loadError && wishes.length === 0 && <p className="wish-empty">Hãy là người đầu tiên gửi lời chúc cho chúng mình.</p>}
            <div className="wish-list">
              {wishes.slice(0, visible).map(wish => (
                <article className="wish-card" key={wish.id}>
                  <p className="wish-message">{wish.message}</p>
                  <div className="wish-byline"><span>— {wish.name}</span><time dateTime={wish.createdAt}>{new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short' }).format(new Date(wish.createdAt))}</time></div>
                </article>
              ))}
            </div>
            {visible < wishes.length && <button className="button outline" type="button" onClick={() => setVisible(n => n + 6)}>Xem thêm lời chúc →</button>}
          </div>
        </div>
      </div>
    </section>
  );
}
