'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile, contact, footer, projects, experience, categories, skills, ui } from '../content';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);
const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const asset = (p) => (/^(https?:)?\/\//.test(p) ? p : `${BASE}/${p.replace(/^\//, '')}`);

const SECTIONS = [
  ['home', true],
  ['about', Boolean(profile.about)],
  ['work', projects.length > 0],
  ['skills', skills.length > 0],
  ['path', experience.length > 0],
  ['contact', true],
].filter(([, show]) => show).map(([id]) => id);
const CATS = categories.filter((c) => skills.some((s) => s.categories.includes(c.id)));

function glyphMask(ch) {
  const S = 256, c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.font = `${S}px devicon`;
  const m = x.measureText(ch);
  const L = m.actualBoundingBoxLeft, R = m.actualBoundingBoxRight, A = m.actualBoundingBoxAscent, D = m.actualBoundingBoxDescent;
  const w = L + R, h = A + D;
  if (!w || !h) return null;
  const k = (S * 0.92) / Math.max(w, h);
  x.setTransform(k, 0, 0, k, S / 2 - ((R - L) / 2) * k, S / 2 - ((D - A) / 2) * k);
  x.fillText(ch, 0, 0);
  return c.toDataURL('image/png');
}

function Icon({ skill }) {
  const { name, icon, scale = 1 } = skill;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const [stage, setStage] = useState(icon && icon !== 'svg' ? 'dev' : 'svg');
  const [mask, setMask] = useState('');
  const ref = useRef(null);
  useEffect(() => {
    let dead = false;
    if (stage === 'dev') {
      const check = () => {
        const c = ref.current ? getComputedStyle(ref.current, '::before').content : '';
        if (!c || c === 'none' || c === 'normal') return setStage('svg');
        const ch = c.replace(/^["']|["']$/g, '');
        document.fonts.load('64px devicon', ch).then(() => {
          if (dead) return;
          const url = glyphMask(ch);
          if (url) { setMask(url); setStage('mask'); } else setStage('svg');
        }).catch(() => { if (!dead) setStage('svg'); });
      };
      if (document.readyState === 'complete') check();
      else addEventListener('load', check, { once: true });
    } else if (stage === 'svg') {
      const img = new Image();
      img.onerror = () => { if (!dead) setStage('mono'); };
      img.src = asset(`icons/${slug}.svg`);
    }
    return () => { dead = true; };
  }, [stage, slug]);
  const style = { '--s': scale };
  if (stage === 'dev') return <i ref={ref} className={`devicon-${icon}`} style={{ ...style, visibility: 'hidden', position: 'absolute' }} />;
  if (stage === 'mask') return <span className="ico" style={{ ...style, '--src': `url(${mask})` }} />;
  if (stage === 'svg') return <span className="ico" style={{ ...style, '--src': `url(${asset(`icons/${slug}.svg`)})` }} />;
  return <b className="mono">{name.slice(0, 2).toUpperCase()}</b>;
}

function Thumb({ image, alt, placeholder }) {
  const [ok, setOk] = useState(Boolean(image));
  return <div className="thumb">{ok ? <img src={asset(image)} alt={alt} loading="lazy" onError={() => setOk(false)} /> : placeholder}</div>;
}

export default function Page() {
  const [theme, setTheme] = useState('light');
  const [lang, setLang] = useState('fa');
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState(0);
  const [photoOk, setPhotoOk] = useState(Boolean(profile.photo));
  const [ftick, setFtick] = useState(0);
  const tabsRef = useRef(null);
  const L = (v) => (v && typeof v === 'object' ? v[lang] ?? v.fa ?? '' : v ?? '');

  useEffect(() => {
    const r = document.documentElement;
    const l = r.lang === 'en' ? 'en' : 'fa';
    setTheme(r.dataset.theme || 'light');
    setLang(l);
    document.title = profile.name[l];
  }, []);

  const toggleTheme = () => {
    const n = theme === 'dark' ? 'light' : 'dark';
    setTheme(n);
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem('theme', n); } catch (e) {}
  };
  const toggleLang = () => {
    const n = lang === 'fa' ? 'en' : 'fa';
    setLang(n);
    const r = document.documentElement;
    r.lang = n; r.dir = n === 'fa' ? 'rtl' : 'ltr'; r.dataset.lang = n;
    document.title = profile.name[n];
    try { localStorage.setItem('lang', n); } catch (e) {}
  };

  useEffect(() => {
    let last = -1;
    const spy = () => {
      let cur = 0;
      const y = innerHeight * 0.4;
      SECTIONS.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= y) cur = i;
      });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = SECTIONS.length - 1;
      if (cur !== last) { last = cur; setActive(cur); }
    };
    addEventListener('scroll', spy, { passive: true });
    spy();
    return () => removeEventListener('scroll', spy);
  }, []);

  useEffect(() => {
    const tabs = tabsRef.current;
    const a = tabs && tabs.children[active];
    if (!a) return;
    const ar = a.getBoundingClientRect(), tr = tabs.getBoundingClientRect();
    tabs.scrollBy({ left: ar.left + ar.width / 2 - (tr.left + tr.width / 2), behavior: 'smooth' });
  }, [active]);

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    addEventListener('load', onLoad);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const dx = getComputedStyle(document.documentElement).direction === 'rtl' ? 1 : -1;
      const has = (s) => document.querySelector(s);
      // hide, then reveal each element (in small groups) as it scrolls into view
      const batchIn = (sel, from = {}, to = {}) => {
        if (!has(sel)) return;
        gsap.set(sel, { autoAlpha: 0, ...from });
        ScrollTrigger.batch(sel, {
          start: 'top 90%', once: true,
          onEnter: (b) => gsap.to(b, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.85, ease: 'power3.out', stagger: 0.12, overwrite: true, clearProps: 'transform,opacity,visibility', ...to }),
        });
      };

      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .fromTo('.top', { autoAlpha: 0, y: -26 }, { autoAlpha: 1, y: 0, duration: 0.7, clearProps: 'transform' })
        .fromTo('.hero', { autoAlpha: 0, y: 36, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, clearProps: 'transform' }, 0.1)
        .from('.hero small, .hero h1, .hero .roles, .hero .btns', { opacity: 0, y: 30, duration: 0.8, stagger: 0.1 }, 0.4)
        .from('.dial', { opacity: 0, scale: 0.82, rotate: -10, duration: 1.1, ease: 'back.out(1.5)', clearProps: 'transform' }, 0.45)
        .from('.badge', { opacity: 0, scale: 0.4, duration: 0.7, ease: 'back.out(2.2)', clearProps: 'transform' }, 1.1);

      batchIn('main section:not(#home) > h2', { y: 36 });

      batchIn('#about .about', { y: 60, scale: 0.97 });
      batchIn('#about .pg', { y: 26 }, { delay: 0.2, stagger: 0.18 });
      batchIn('#about .pts li', { x: dx * 28 }, { delay: 0.3, stagger: 0.08, duration: 0.6 });
      batchIn('#about .stats .pr', { y: 24, scale: 0.8 }, { delay: 0.2, ease: 'back.out(1.7)' });
      batchIn('#about .tagline', { y: 20 }, { delay: 0.5 });
      document.querySelectorAll('#about .stats .pr b').forEach((el) => {
        const node = el.firstChild;
        const txt = node && node.nodeValue;
        const m = txt && txt.match(/[0-9۰-۹]+/);
        if (!m) return;
        const fa = /[۰-۹]/.test(m[0]);
        const end = parseInt(m[0].replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)), 10);
        const fmt = new Intl.NumberFormat(fa ? 'fa-IR' : 'en-US', { useGrouping: false });
        const o = { v: 0 };
        gsap.to(o, {
          v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          onUpdate: () => { node.nodeValue = txt.replace(m[0], fmt.format(Math.round(o.v))); },
        });
      });

      batchIn('#work .card', { y: 70, scale: 0.95 }, { duration: 0.9, stagger: 0.15 });
      gsap.utils.toArray('#work .thumb').forEach((t) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: t, start: 'top 90%', once: true } });
        tl.fromTo(t, { clipPath: 'inset(0% 0% 100% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1, ease: 'power3.inOut', clearProps: 'clipPath', delay: 0.15 });
        const img = t.querySelector('img');
        if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.3, ease: 'power3.out', clearProps: 'transform' }, 0.15);
      });

      batchIn('#skills .flt button', { y: 18 }, { stagger: 0.06, duration: 0.6 });
      batchIn('#skills .sc', { y: 26, scale: 0.9 }, { duration: 0.6, stagger: 0.05, ease: 'back.out(1.6)' });

      batchIn('#path .tl .c', { y: 50, x: dx * 32 }, { stagger: 0.15 });
      if (has('.tl-line i')) gsap.fromTo('.tl-line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.tl', start: 'top 70%', end: 'bottom 75%', scrub: 0.6 } });

      batchIn('#contact .contact', { y: 60, scale: 0.96 });
      batchIn('#contact .contact h2', { y: 30 }, { delay: 0.2 });
      batchIn('#contact .mail', { y: 20, scale: 0.9 }, { delay: 0.35 });
      batchIn('#contact .btn', { y: 20 }, { delay: 0.45, stagger: 0.1, duration: 0.6 });
    });
    return () => { removeEventListener('load', onLoad); mm.revert(); };
  }, []);

  useIso(() => {
    if (!ftick || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo('#skills .sc', { autoAlpha: 0, y: 24, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.035, ease: 'back.out(1.6)', overwrite: true, clearProps: 'transform,opacity,visibility' });
    ScrollTrigger.refresh();
  }, [ftick]);
  useEffect(() => { ScrollTrigger.refresh(); }, [lang]);

  const external = (u) => (/^https?:/.test(u) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
  const paras = L(profile.about).split('\n\n');

  return (
    <>
      <header className="top">
        <div className="wrap bar">
          <button className="sw" role="switch" aria-label="Theme / تم" aria-checked={theme === 'dark'} onClick={toggleTheme}>
            <span className="k">
              <svg className="su" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
              <svg className="mo" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></svg>
            </span>
          </button>
          <nav className="tabs" ref={tabsRef} aria-label="Sections">
            {SECTIONS.map((id, i) => (
              <a key={id} href={'#' + id} className={active === i ? 'on' : ''}>{L(ui.nav[id])}</a>
            ))}
          </nav>
          <button className="lg" aria-label="Language / زبان" onClick={toggleLang}>
            <span className="k" /><span>فا</span><span>EN</span>
          </button>
        </div>
      </header>

      <main className="wrap">
        <section id="home" style={{ paddingTop: 12 }}>
          <div className="c hero">
            <div>
              <small>{L(profile.greeting)}</small>
              <h1>{L(profile.name)}</h1>
              <div className="roles">{profile.roles.map((r, i) => <span key={i}>{L(r)}</span>)}</div>
              <div className="btns">
                {projects.length > 0 && <a className="btn p" href="#work">{L(ui.cta1)}</a>}
                <a className="btn" href="#contact">{L(ui.cta2)}</a>
              </div>
            </div>
            <div className="dial">
              <div className="ring" aria-hidden="true" />
              <div className="core">
                {photoOk && <img className="ph" src={asset(profile.photo)} alt={L(profile.name)} onError={() => setPhotoOk(false)} />}
                <span className="ini">{profile.initials}</span>
              </div>
              {profile.badge && <div className="badge"><b>{L(profile.badge.value)}</b><span>{L(profile.badge.label)}</span></div>}
            </div>
          </div>
        </section>

        {SECTIONS.includes('about') && (
          <section id="about">
            <h2>{L(ui.nav.about)}</h2>
            <div className="c about">
              <div>
                {paras.map((p, i) => {
                  const [head, ...rest] = p.split('\n');
                  return (
                    <div className="pg" key={i}>
                      <p>{head}</p>
                      {rest.length > 0 && <ul className="pts">{rest.map((x, j) => <li key={j}>{x}</li>)}</ul>}
                    </div>
                  );
                })}
              </div>
              <div className="side">
                {profile.stats && profile.stats.length > 0 && (
                  <div className="stats">
                    {profile.stats.map((s, i) => <div className="pr" key={i}><b>{L(s.value)}</b><span>{L(s.label)}</span></div>)}
                  </div>
                )}
                {profile.tagline && <div className="tagline">{L(profile.tagline)}</div>}
              </div>
            </div>
          </section>
        )}

        {SECTIONS.includes('work') && (
          <section id="work">
            <h2>{L(ui.nav.work)}</h2>
            <div className="grid">
              {projects.map((p, i) => {
                const Tag = p.link ? 'a' : 'div';
                return (
                <Tag className={'c card' + (p.link ? '' : ' nolink')} key={i} {...(p.link ? { href: p.link, ...external(p.link) } : {})}>
                  <Thumb image={p.image} alt={L(p.title)} placeholder={L(ui.imagePlaceholder)} />
                  <div className="chd">
                    <div><h3>{L(p.title)}</h3><p>{L(p.description)}</p></div>
                    <span className="go" aria-hidden="true">↗</span>
                  </div>
                  <div className="tg">{(p.tags || []).map((tg, j) => <span className="chip" key={j}>{L(tg)}</span>)}</div>
                </Tag>
                );
              })}
            </div>
          </section>
        )}

        {SECTIONS.includes('skills') && (
          <section id="skills">
            <h2>{L(ui.nav.skills)}</h2>
            <div className="flt">
              {[{ id: 'all', label: ui.all }, ...CATS].map((c) => (
                <button key={c.id} className={filter === c.id ? 'on' : ''} onClick={() => { setFilter(c.id); setFtick((n) => n + 1); }}>{L(c.label)}</button>
              ))}
            </div>
            <div className="sg">
              {skills.filter((s) => filter === 'all' || s.categories.includes(filter)).map((s, k) => (
                <div className="sc" tabIndex={0} key={filter + s.name} style={{ animationDelay: `${Math.min(k, 12) * 25}ms` }}>
                  <span className="ic"><Icon skill={s} /></span><span>{s.name}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {SECTIONS.includes('path') && (
          <section id="path">
            <h2>{L(ui.nav.path)}</h2>
            <div className="tl">
              <div className="tl-line" aria-hidden="true"><i /></div>
              {experience.map((e, i) => (
                <div className="c" key={i}>
                  <span className="chip" style={{ justifySelf: 'start' }}>{L(e.period)}</span>
                  <h3>{L(e.title)}</h3>
                  <p>{L(e.description)}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="contact">
          <div className="c contact">
            <h2>{L(contact.heading)}</h2>
            <a className="mail" href={`mailto:${contact.email}`}>{contact.email}</a>
            <div className="btns">
              {contact.links.map((l, i) => l.url
                ? <a className="btn lnk" key={i} href={l.url} {...external(l.url)}>{L(l.label)}</a>
                : <span className="btn lnk off" key={i} aria-disabled="true">{L(l.label)}</span>)}
            </div>
          </div>
        </section>
      </main>
      <footer>{L(footer)}</footer>
    </>
  );
}
