import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Clock3, MapPin, Moon, Sun, TrainFront, X } from 'lucide-react';
import type { LanguageCode, PlaceItem } from '../types/kroute';
import { getPlaceAccess, getPlaceCategory, getPlaceDescription, getPlaceName, getPlaceSecondaryName } from '../data/masterData';
import { fetchPlacePhoto, type PlacePhotoInfo } from '../utils/placePhoto';

interface NightWindowExperienceProps {
  lang: LanguageCode;
  place: PlaceItem;
  onClose: () => void;
  onAddToTrip: () => void;
}

const STAGES = [
  { label: 'DUSK', time: '18:40', title: 'Leaving the city', sky: 'dusk' },
  { label: 'BLUE HOUR', time: '20:15', title: 'Across the quiet', sky: 'blue' },
  { label: 'NIGHT', time: '23:50', title: 'Between stations', sky: 'night' },
  { label: 'DAWN', time: '05:35', title: 'The world returns', sky: 'dawn' },
  { label: 'MORNING', time: '07:10', title: 'A new place', sky: 'morning' },
] as const;

export function NightWindowExperience({ lang, place, onClose, onAddToTrip }: NightWindowExperienceProps) {
  const [progress, setProgress] = useState(34);
  const [photo, setPhoto] = useState<PlacePhotoInfo | null>(null);
  const [photoLoading, setPhotoLoading] = useState(true);
  const [sceneOffset, setSceneOffset] = useState({ x: 0, y: 0 });
  const shellRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    let active = true;
    setPhoto(null);
    setPhotoLoading(true);
    void fetchPlacePhoto(place).then((result) => {
      if (!active) return;
      setPhoto(result);
      setPhotoLoading(false);
    }).catch(() => { if (active) setPhotoLoading(false); });
    return () => { active = false; };
  }, [place.id]);

  useEffect(() => {
    setProgress(34);
    setSceneOffset({ x: 0, y: 0 });
  }, [place.id]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current(); return; }
      if (event.key !== 'Tab') return;
      const root = shellRef.current;
      if (!root) return;
      const focusable: HTMLElement[] = Array.from(root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')) as HTMLElement[];
      if (!focusable.length) return;
      const first = focusable[0] as HTMLElement;
      const last = focusable[focusable.length - 1] as HTMLElement;
      if (!root.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousActiveElement?.focus();
    };
  }, []);
  const stageIndex = Math.min(STAGES.length - 1, Math.floor((progress / 100) * STAGES.length));
  const stage = STAGES[stageIndex];
  const mapUrl = Number.isFinite(place.lat) && Number.isFinite(place.lng) ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.nameEn} ${place.nameKo}`)}`;
  const placeName = getPlaceName(place, lang);
  const secondaryName = getPlaceSecondaryName(place, lang);
  const description = getPlaceDescription(place, lang);
  const category = getPlaceCategory(place, lang);
  const access = getPlaceAccess(place, lang);
  const labels = useMemo(() => ({
    ko: { close: '닫기', route: '여정 미리보기', address: '주소', hours: '운영시간', price: '요금', drag: '창밖의 시간을 움직여 보세요', add: '이 장소를 일정에 담기', from: '출발', to: '도착 예정', stops: '여정의 장면', window: '창가의 풍경', map: '지도에서 보기', photo: '사진 출처', loading: '장소의 풍경을 불러오는 중' },
    en: { close: 'Close', route: 'Journey preview', address: 'ADDRESS', hours: 'OPENING HOURS', price: 'PRICE', drag: 'Drag to move through time', add: 'Add this place to itinerary', from: 'DEPARTURE', to: 'ARRIVAL', stops: 'JOURNEY FRAMES', window: 'YOUR WINDOW', map: 'Open map', photo: 'PHOTO CREDIT', loading: 'Loading destination view' },
    ja: { close: '閉じる', route: '旅のプレビュー', address: '住所', hours: '営業時間', price: '料金', drag: '時間を動かしてみてください', add: '旅程に追加', from: '出発', to: '到着予定', stops: '旅のシーン', window: '窓の外の景色', map: '地図で見る', photo: '写真提供', loading: '風景を読み込み中' },
    zh: { close: '关闭', route: '旅程预览', address: '地址', hours: '开放时间', price: '费用', drag: '拖动，穿越时间', add: '添加到行程', from: '出发', to: '预计抵达', stops: '旅途片段', window: '窗外风景', map: '查看地图', photo: '图片来源', loading: '正在加载目的地景色' },
    es: { close: 'Cerrar', route: 'Vista previa del viaje', address: 'DIRECCIÓN', hours: 'HORARIO', price: 'PRECIO', drag: 'Arrastra para avanzar en el tiempo', add: 'Añadir al itinerario', from: 'SALIDA', to: 'LLEGADA', stops: 'ESCENAS DEL VIAJE', window: 'TU VENTANA', map: 'Abrir mapa', photo: 'Créditos de foto', loading: 'Cargando paisaje' },
    ru: { close: 'Закрыть', route: 'Предпросмотр поездки', address: 'АДРЕС', hours: 'ЧАСЫ РАБОТЫ', price: 'ЦЕНА', drag: 'Перемещайтесь во времени', add: 'Добавить в маршрут', from: 'ОТПРАВЛЕНИЕ', to: 'ПРИБЫТИЕ', stops: 'КАДРЫ ПУТЕШЕСТВИЯ', window: 'ВИД ИЗ ОКНА', map: 'Открыть карту', photo: 'Автор фото', loading: 'Загрузка пейзажа' },
  }[lang] ?? { close: 'Close', route: 'Journey preview', address: 'ADDRESS', hours: 'OPENING HOURS', price: 'PRICE', drag: 'Drag to move through time', add: 'Add this place to itinerary', from: 'DEPARTURE', to: 'ARRIVAL', stops: 'JOURNEY FRAMES', window: 'YOUR WINDOW', map: 'Open map', photo: 'PHOTO CREDIT', loading: 'Loading destination view' }), [lang]);

  return createPortal((
    <AnimatePresence>
      <motion.div className="night-window-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.section ref={shellRef} className="night-window-shell" data-sky={stage.sky} role="dialog" aria-modal="true" aria-label={labels.route}
          initial={{ y: 28, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 18, opacity: 0, scale: .98 }}
          transition={{ duration: .42, ease: [.2, .8, .2, 1] }} onClick={(event) => event.stopPropagation()}>
          <button ref={closeRef} className="night-window-close" type="button" onClick={onClose} aria-label={labels.close}><X size={18}/></button>
          <div className="night-window-topline"><span>V.ROUTE / NIGHT WINDOW</span><span>{labels.route}</span></div>
          <div className="night-window-ticket">
            <div className="night-window-scene" aria-label={labels.window}
              onPointerMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); setSceneOffset({ x: ((event.clientX - rect.left) / rect.width - .5) * 12, y: ((event.clientY - rect.top) / rect.height - .5) * 8 }); }}
              onPointerLeave={() => setSceneOffset({ x: 0, y: 0 })}>
              {photo?.imageUrl && <img className="night-window-photo" src={photo.imageUrl} alt={placeName} onError={() => { setPhoto(null); setPhotoLoading(false); }} style={{ transform: `scale(1.08) translate3d(${sceneOffset.x}px, ${sceneOffset.y}px, 0)` }} />}
              <div className="night-window-photo-wash" />
              <div className="night-window-sun" />
              <div className="night-window-moon"><Moon size={24}/></div>
              <div className="night-window-stars" />
              <div className="night-window-land night-window-land-back" />
              <div className="night-window-land night-window-land-front" />
              <div className="night-window-river" />
              <div className="night-window-reflection" />
              <div className="night-window-glass-grain" />
              <div className="night-window-scene-caption"><span>{stage.label} · {stage.time}</span><strong>{stage.title}</strong><small>{placeName}</small></div>
              <div className="night-window-window-frame"><i/><i/><i/><i/></div>
              {photoLoading && <span className="night-window-loading">{labels.loading}</span>}
              {!photoLoading && !photo?.imageUrl && <span className="night-window-loading night-window-photo-fallback" aria-live="polite">{placeName}</span>}
            </div>
            <div className="night-window-info">
              <div className="night-window-kicker"><TrainFront size={15}/> SLEEPER JOURNEY · 01</div>
              <h2>{placeName}</h2>
              <p>{secondaryName}</p>
              <span className="night-window-category">{category}</span>
              <p className="night-window-description">{description}</p>
              <div className="night-window-place-meta">
                {place.address && <div><small>{labels.address}</small><span>{lang === 'ko' ? place.address : (place.addressEn || place.address)}</span></div>}
                {place.hours && <div><small>{labels.hours}</small><span>{place.hours}</span></div>}
                {place.price && <div><small>{labels.price}</small><span>{place.price}</span></div>}
                {access && <div><small>{lang === 'ko' ? '이용 안내' : lang === 'ja' ? 'アクセス' : lang === 'zh' ? '交通方式' : lang === 'es' ? 'ACCESO' : lang === 'ru' ? 'ДОСТУП' : 'ACCESS'}</small><span>{access}</span></div>}
              </div>
              <div className="night-window-route-line"><span/><span/><span/><span/><span/></div>
              <div className="night-window-stations"><div><small>{labels.from}</small><b>V.ROUTE CENTRAL</b><time>18:40</time></div><div className="night-window-station-end"><small>{labels.to}</small><b>{placeName}</b><time>07:10</time></div></div>
              <div className="night-window-scrubber-label"><span>{labels.stops}</span><b>{progress}%</b></div>
              <input aria-label={labels.drag} className="night-window-range" type="range" min="0" max="100" value={progress} onChange={(event) => setProgress(Number(event.target.value))} />
              <div className="night-window-stage-picks" aria-label={labels.stops}>{STAGES.map((item, index) => <button key={item.label} type="button" className={index === stageIndex ? 'is-active' : ''} onClick={() => setProgress(Math.round((index / (STAGES.length - 1)) * 100))} aria-label={`${item.label} ${item.time}`}><span />{item.label}</button>)}</div>
              <p className="night-window-hint"><Clock3 size={12}/>{labels.drag}</p>
              <div className="night-window-actions"><a href={mapUrl} target="_blank" rel="noreferrer" className="night-window-map"><MapPin size={15}/>{labels.map}</a><button className="night-window-add" type="button" onClick={onAddToTrip}>{labels.add}<ArrowUpRight size={16}/></button></div>
              {photo?.attributionText && <a className="night-window-credit" href={photo.sourceUrl || photo.imageUrl} target="_blank" rel="noreferrer">{labels.photo}: {photo.attributionText}</a>}
            </div>
          </div>
          <div className="night-window-footer"><span><Sun size={14}/> {STAGES[0].time}</span><span><ArrowDown size={13}/> DRAG THE JOURNEY</span><span><Moon size={14}/> {STAGES[4].time}</span></div>
        </motion.section>
      </motion.div>
    </AnimatePresence>
  ), document.body);
}
