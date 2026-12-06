import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  CalendarPlus,
  ChevronDown,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  MapPinned,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CalendarExportPopover } from './CalendarExportPopover';
import { COPY, formatCopy, formatDayLabel } from '../data/copy';
import {
  ALL_PLACES,
  ALL_PROVINCES,
  getCountryCodeForPlace,
  getHubLabel,
  getPlace,
  getPlaceCategory,
  getPlaceName,
  getProvince,
  getProvinceLabel,
} from '../data/masterData';
import {
  HONG_KONG_GUIDE_BY_LANG,
  JAPAN_GUIDE_BY_LANG,
  MACAU_GUIDE_BY_LANG,
  RUSSIA_GUIDE_BY_LANG,
  SINGAPORE_GUIDE_BY_LANG,
  TAIWAN_GUIDE_BY_LANG,
  THAILAND_GUIDE_BY_LANG,
  VIETNAM_GUIDE_BY_LANG,
  PHILIPPINES_GUIDE_BY_LANG,
} from '../data/countryGuides';
import { ensureAllCountriesLoaded, useCountryCacheVersion } from '../data/countryRegistry';
import {
  generateSmartOfflineItinerary,
  validateAiItineraryDays,
} from '../utils/aiPlanner';
import { buildExternalMapUrl, searchPlaces } from '../utils/mapGeometry';
import { MAX_ROUTE_DAYS } from '../utils/storage';
import {
  calculateDaySegments,
  calculateTotalTravel,
  formatTravelDuration,
} from '../utils/travelTime';
import type { CountryCode, LanguageCode, RouteDay, TravelGuideItem } from '../types/kroute';

interface RoutePlannerProps {
  lang: LanguageCode;
  activeCountry: CountryCode;
  days: RouteDay[];
  activeDayIdx: number;
  canUndoOptimize: boolean;
  onSelectDay: (idx: number) => void;
  onAddDay: (count?: number) => void;
  onDeleteDay: (idx: number) => void;
  onAddPlaceToDay: (placeId: string, dayIdx: number) => void;
  onRemoveStop: (dayIdx: number, stopIdx: number) => void;
  onMoveStop: (dayIdx: number, stopIdx: number, direction: -1 | 1) => void;
  onOptimizeDay: (dayIdx: number) => void;
  onUndoOptimize: (dayIdx: number) => void;
  onUpdateStopNote: (dayIdx: number, stopIdx: number, note: string) => void;
  onOpenDetail: (placeId: string) => void;
  onGoExplore: () => void;
  tripStartDate: string;
  onChangeTripStartDate: (nextDate: string) => void;
  onCalendarExportSuccess: (count: number) => void;
  onCopyShareCode: () => void;
  onCopyShareLink: () => void;
  onApplyAiItinerary: (aiDays: RouteDay[], summary: string, source: 'ai' | 'fallback') => void;
}

const AI_PRESETS: Record<LanguageCode, string[]> = {
  ko: ['성수 카페 + 경복궁 2일', '부산 오션뷰 2일', '제주 핫플 카페 3일'],
  en: ['Seongsu cafes & palace 2d', 'Busan ocean view 2d', 'Jeju cafe tour 3d'],
  ja: ['聖水カフェ＋景福宮 2日', '釜山オーシャンビュー 2日', '済州カフェ巡り 3日'],
  es: ['Seúl cafés y palacio 2d', 'Busan costa 2d', 'Jeju cafés 3d'],
  zh: ['圣水咖啡 + 景福宫 2天', '釜山海景 2天', '济州咖啡 3天'],
  ru: ['Сеул кафе и дворец 2д', 'Пусан океан 2д', 'Чеджу кафе 3д'],
};

const AI_PRESETS_RU: Record<LanguageCode, string[]> = {
  ko: ['모스크바 크렘린 + 맛집 2일', '상트 에르미타주 2일', '블라디보스토크 킹크랩 2일'],
  en: ['Moscow Kremlin & dining 2d', 'St. Petersburg Hermitage 2d', 'Vladivostok crab & bay 2d'],
  ja: ['モスクワ クレムリン＋グルメ 2日', 'サンクト エルミタージュ 2日', 'ウラジオストク カニ＋海 2日'],
  es: ['Moscú Kremlin y comida 2d', 'San Petersburgo Hermitage 2d', 'Vladivostok mariscos 2d'],
  zh: ['莫斯科克里姆林 + 美食 2天', '圣彼得堡冬宫 2天', '海参崴帝王蟹 2天'],
  ru: ['Москва Кремль и гастро 2д', 'Петербург Эрмитаж 2д', 'Владивосток море и краб 2д'],
};

const AI_PRESETS_JP: Record<LanguageCode, string[]> = {
  ko: ['도쿄 시부야·아사쿠사 2일', '오사카·교토 핵심 2일', '삿포로·오타루 2일'],
  en: ['Tokyo Shibuya & Asakusa 2d', 'Osaka & Kyoto classics 2d', 'Sapporo & Otaru 2d'],
  ja: ['東京 渋谷・浅草 2日', '大阪・京都 王道 2日', '札幌・小樽 2日'],
  es: ['Tokio Shibuya y Asakusa 2d', 'Osaka y Kioto 2d', 'Sapporo y Otaru 2d'],
  zh: ['东京涉谷与浅草 2天', '大阪与京都精华 2天', '札幌与小樽 2天'],
  ru: ['Токио Сибуя и Асакуса 2д', 'Осака и Киото 2д', 'Саппоро и Отару 2д'],
};

const AI_PRESETS_SG: Record<LanguageCode, string[]> = {
  ko: ['마리나 베이 + 가든스 2일', '차이나타운·티옹바루 카페 2일', '센토사 힐링 1일'],
  en: ['Marina Bay & Gardens 2d', 'Chinatown & Tiong Bahru cafes 2d', 'Sentosa highlights 1d'],
  ja: ['マリーナベイ＆ガーデンズ 2日', 'チャイナタウン＆カフェ 2日', 'セントーサ満喫 1日'],
  es: ['Marina Bay y Jardines 2d', 'Chinatown y cafés 2d', 'Sentosa 1d'],
  zh: ['滨海湾与花园 2天', '牛车水与中峇鲁咖啡 2天', '圣淘沙 1天'],
  ru: ['Марина-Бей и Сады 2д', 'Чайнатаун и кафе 2д', 'Сентоза 1д'],
};

const AI_PRESETS_HK: Record<LanguageCode, string[]> = {
  ko: ['센트럴·소호 + 빅토리아 피크 2일', '침사추이 야경 + K11 카페 2일', '몽콕·란타우섬 2일'],
  en: ['Central Soho & Victoria Peak 2d', 'Tsim Sha Tsui skyline & cafes 2d', 'Mong Kok & Lantau 2d'],
  ja: ['中環SOHO＆ピーク 2日', '尖沙咀夜景＆カフェ 2日', '旺角＆ランタウ島 2日'],
  es: ['Central Soho y Peak 2d', 'Tsim Sha Tsui y cafés 2d', 'Mong Kok y Lantau 2d'],
  zh: ['中环苏豪与太平山 2天', '尖沙咀夜景与咖啡 2天', '旺角与大屿山 2天'],
  ru: ['Централ Сохо и Пик 2д', 'Чимсачёй и кафе 2д', 'Монгкок и Лантау 2д'],
};

const AI_PRESETS_MO: Record<LanguageCode, string[]> = {
  ko: ['성 바울·세나도 구시가지 1일', '타이파 빌리지 에그타르트 + 코타이 2일', '아마사원·콜로안 산책 1일'],
  en: ['Ruins of St. Paul & Senado 1d', 'Taipa Village & Cotai 2d', 'A-Ma Temple & Coloane 1d'],
  ja: ['聖ポール天主堂跡＆セナド 1日', 'タイパ＆コタイ 2日', '媽閣廟＆コロアン 1日'],
  es: ['Ruinas de San Pablo y Senado 1d', 'Taipa Village y Cotai 2d', 'Templo A-Ma y Coloane 1d'],
  zh: ['大三巴与议事亭前地 1天', '氹仔与路氹 2天', '妈阁庙与路环 1天'],
  ru: ['Руины Св. Павла и Сенадо 1д', 'Тайпа и Котай 2д', 'А-Ма и Колоан 1д'],
};

const AI_PRESETS_TW: Record<LanguageCode, string[]> = {
  ko: ['타이베이 101 + 야시장 2일', '예류·스펀·지우펀 근교 1일', '타이중 일월담 · 타이난 미식 2일'],
  en: ['Taipei 101 & night markets 2d', 'Jiufen, Shifen & Yehliu 1d', 'Sun Moon Lake & Tainan food 2d'],
  ja: ['台北101＋夜市グルメ 2日', '九份・十分・野柳 1日', '日月潭・台南グルメ 2日'],
  es: ['Taipéi 101 y mercados 2d', 'Jiufen, Shifen y Yehliu 1d', 'Lago Sol y Luna y Tainan 2d'],
  zh: ['台北101与夜市 2天', '九份十分野柳 1天', '日月潭与台南美食 2天'],
  ru: ['Тайбэй 101 и рынки 2д', 'Цзюфэнь, Шифэнь и Елю 1д', 'Жиюэтань и Тайнань 2д'],
};

const AI_PRESETS_TH: Record<LanguageCode, string[]> = {
  ko: ['방콕 왕궁·왓아룬 + 카페 2일', '치앙마이 올드시티·님만 2일', '푸켓 올드타운·선셋 2일'],
  en: ['Bangkok Grand Palace & cafes 2d', 'Chiang Mai Old City & Nimman 2d', 'Phuket Old Town & sunset 2d'],
  ja: ['バンコク王宮＆カフェ 2日', 'チェンマイ旧市街＆ニマン 2日', 'プーケット旧市街＆夕日 2日'],
  es: ['Bangkok Palacio y cafés 2d', 'Chiang Mai y Nimman 2d', 'Phuket y atardecer 2d'],
  zh: ['曼谷大皇宫与咖啡 2天', '清迈古城与宁曼 2天', '普吉老街与日落 2天'],
  ru: ['Бангкок дворец и кафе 2д', 'Чиангмай и Нимман 2д', 'Пхукет и закат 2д'],
};

const AI_PRESETS_VN: Record<LanguageCode, string[]> = {
  ko: ['다낭 바나힐·호이안 + 카페 2일', '하노이 에그커피·사파 2일', '푸꾸옥 선셋타운·사오비치 2일'],
  en: ['Da Nang Golden Bridge & Hoi An 2d', 'Hanoi Old Quarter & Sapa 2d', 'Phu Quoc Sunset Town & beaches 2d'],
  ja: ['ダナン黄金橋＆ホイアン 2日', 'ハノイ旧市街＆サパ 2日', 'フーコック・サンセットタウン 2日'],
  es: ['Da Nang y Hoi An 2d', 'Hanói y Sapa 2d', 'Phu Quoc y playas 2d'],
  zh: ['岘港巴拿山与会安 2天', '河内老街与沙巴 2天', '富国岛日落镇与海滩 2天'],
  ru: ['Дананг, Золотой мост и Хойан 2д', 'Ханой и Сапа 2д', 'Фукуок и Закатный город 2д'],
};

const AI_PRESETS_PH: Record<LanguageCode, string[]> = {
  ko: ['세부·보홀 호핑투어 + 카페 3일', '마닐라 인트람로스·BGC 2일', '보라카이 화이트비치·선셋 2일'],
  en: ['Cebu & Bohol island hopping 3d', 'Manila Intramuros & BGC 2d', 'Boracay White Beach & sunset 2d'],
  ja: ['セブ・ボホール島巡り 3日', 'マニラ・イントラムロス＆BGC 2日', 'ボラカイ・ホワイトビーチ＆夕日 2日'],
  es: ['Cebú y Bohol de isla en isla 3d', 'Intramuros y BGC en Manila 2d', 'Borácay, Playa Blanca y atardecer 2d'],
  zh: ['宿务与薄荷岛跳岛游 3天', '马尼拉王城与BGC 2天', '长滩岛白沙滩与日落 2天'],
  ru: ['Себу и Бохол: тур по островам 3д', 'Манила: Интрамурос и BGC 2д', 'Боракай: Белый пляж и закат 2д'],
};

interface StopMemoInputProps {
  value: string;
  placeholder: string;
  onCommit: (nextValue: string) => void;
}

function StopMemoInput({ value, placeholder, onCommit }: StopMemoInputProps) {
  const [draft, setDraft] = useState(value);
  const timerRef = useRef<number | null>(null);
  const lastCommittedRef = useRef(value);

  useEffect(() => {
    setDraft(value);
    lastCommittedRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const flushCommit = (nextVal: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (nextVal !== lastCommittedRef.current) {
      lastCommittedRef.current = nextVal;
      onCommit(nextVal);
    }
  };

  return (
    <input
      type="text"
      value={draft}
      placeholder={placeholder}
      aria-label={placeholder}
      onChange={(event) => {
        const nextVal = event.target.value;
        setDraft(nextVal);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          flushCommit(nextVal);
        }, 250);
      }}
      onBlur={(event) => flushCommit(event.target.value)}
      className="glass-subsurface-subtle w-full min-h-[44px] rounded-[12px] px-3 py-2 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-colors duration-150"
    />
  );
}

export function RoutePlanner({
  lang,
  activeCountry,
  days,
  activeDayIdx,
  canUndoOptimize,
  onSelectDay,
  onAddDay,
  onDeleteDay,
  onAddPlaceToDay,
  onRemoveStop,
  onMoveStop,
  onOptimizeDay,
  onUndoOptimize,
  onUpdateStopNote,
  onOpenDetail,
  onGoExplore,
  tripStartDate,
  onChangeTripStartDate,
  onCalendarExportSuccess,
  onCopyShareCode,
  onCopyShareLink,
  onApplyAiItinerary,
}: RoutePlannerProps) {
  const copy = COPY[lang];
  const countryCacheVersion = useCountryCacheVersion();
  useEffect(() => {
    void ensureAllCountriesLoaded();
  }, []);

  const presets =
    activeCountry === 'RU'
      ? AI_PRESETS_RU[lang]
      : activeCountry === 'JP'
        ? AI_PRESETS_JP[lang]
        : activeCountry === 'SG'
          ? AI_PRESETS_SG[lang]
          : activeCountry === 'HK'
            ? AI_PRESETS_HK[lang]
            : activeCountry === 'MO'
              ? AI_PRESETS_MO[lang]
              : activeCountry === 'TW'
                ? AI_PRESETS_TW[lang]
                : activeCountry === 'TH'
                  ? AI_PRESETS_TH[lang]
                  : activeCountry === 'VN'
                    ? AI_PRESETS_VN[lang]
                    : activeCountry === 'PH'
                      ? AI_PRESETS_PH[lang]
                      : AI_PRESETS[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkDaysCount, setBulkDaysCount] = useState(2);
  const [calendarPopoverOpen, setCalendarPopoverOpen] = useState(false);
  const [exitingStopKeys, setExitingStopKeys] = useState<Record<string, boolean>>({});
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiDaysCount, setAiDaysCount] = useState(2);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<'empty' | 'invalid' | null>(null);
  const [aiLastResult, setAiLastResult] = useState<{
    source: 'ai' | 'fallback';
    summary: string;
  } | null>(null);

  const aiInputRef = useRef<HTMLInputElement | null>(null);
  const dayStripRef = useRef<HTMLDivElement | null>(null);
  const hasMountedDayScrollRef = useRef(false);
  const dayTabRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const activeDay = days[activeDayIdx] || days[0];
  const activeDayLabel = formatDayLabel(lang, activeDayIdx + 1);
  const addedPlaceIds = useMemo(
    () => new Set(activeDay?.stops.map((stop) => stop.placeId) || []),
    [activeDay]
  );

  const hasRussiaStopInTrip = useMemo(
    () =>
      days.some((d) =>
        d.stops.some((s) => {
          const p = getPlace(s.placeId);
          return p ? getCountryCodeForPlace(p) === 'RU' : false;
        })
      ),
    [days, countryCacheVersion]
  );
  const hasJapanStopInTrip = useMemo(
    () =>
      days.some((d) =>
        d.stops.some((s) => {
          const p = getPlace(s.placeId);
          return p ? getCountryCodeForPlace(p) === 'JP' : false;
        })
      ),
    [days, countryCacheVersion]
  );
  const hasSingaporeStopInTrip = useMemo(
    () =>
      days.some((d) =>
        d.stops.some((s) => {
          const p = getPlace(s.placeId);
          return p ? getCountryCodeForPlace(p) === 'SG' : false;
        })
      ),
    [days, countryCacheVersion]
  );
  const hasHongKongStopInTrip = useMemo(
    () =>
      days.some((d) =>
        d.stops.some((s) => {
          const p = getPlace(s.placeId);
          return p ? getCountryCodeForPlace(p) === 'HK' : false;
        })
      ),
    [days, countryCacheVersion]
  );
  const hasMacauStopInTrip = useMemo(
    () =>
      days.some((d) =>
        d.stops.some((s) => {
          const p = getPlace(s.placeId);
          return p ? getCountryCodeForPlace(p) === 'MO' : false;
        })
      ),
    [days, countryCacheVersion]
  );
  const hasTaiwanStopInTrip = useMemo(
    () =>
      days.some((d) =>
        d.stops.some((s) => {
          const p = getPlace(s.placeId);
          return p ? getCountryCodeForPlace(p) === 'TW' : false;
        })
      ),
    [days, countryCacheVersion]
  );
  const hasThailandStopInTrip = useMemo(
    () =>
      days.some((d) =>
        d.stops.some((s) => {
          const p = getPlace(s.placeId);
          return p ? getCountryCodeForPlace(p) === 'TH' : false;
        })
      ),
    [days, countryCacheVersion]
  );
  const hasVietnamStopInTrip = useMemo(
    () =>
      days.some((d) =>
        d.stops.some((s) => {
          const p = getPlace(s.placeId);
          return p ? getCountryCodeForPlace(p) === 'VN' : false;
        })
      ),
    [days, countryCacheVersion]
  );
  const showRussiaGuide = activeCountry === 'RU' || hasRussiaStopInTrip;
  const showJapanGuide = activeCountry === 'JP' || hasJapanStopInTrip;
  const showSingaporeGuide = activeCountry === 'SG' || hasSingaporeStopInTrip;
  const showHongKongGuide = activeCountry === 'HK' || hasHongKongStopInTrip;
  const showMacauGuide = activeCountry === 'MO' || hasMacauStopInTrip;
  const showTaiwanGuide = activeCountry === 'TW' || hasTaiwanStopInTrip;
  const showThailandGuide = activeCountry === 'TH' || hasThailandStopInTrip;
  const showVietnamGuide = activeCountry === 'VN' || hasVietnamStopInTrip;
  const hasPhilippinesStopInTrip = useMemo(
    () => days.some((day) => day.stops.some((stop) => {
      const place = getPlace(stop.placeId);
      return place ? getCountryCodeForPlace(place) === 'PH' : false;
    })),
    [days, countryCacheVersion]
  );
  const showPhilippinesGuide = activeCountry === 'PH' || hasPhilippinesStopInTrip;

  const searchResults = useMemo(
    () => searchPlaces(searchQuery, ALL_PLACES, getProvince, getHubLabel, lang),
    [searchQuery, lang, countryCacheVersion]
  );

  const daySegments = useMemo(
    () => calculateDaySegments(activeDay?.stops || [], getPlace),
    [activeDay?.stops, countryCacheVersion]
  );

  const totalTravel = useMemo(() => calculateTotalTravel(daySegments), [daySegments]);

  // Smoothly center the selected day pill inside its own strip without scrolling outer containers
  useEffect(() => {
    const strip = dayStripRef.current;
    const activePill = dayTabRefs.current.get(activeDayIdx);
    if (!strip || !activePill) return;
    if (!hasMountedDayScrollRef.current) {
      hasMountedDayScrollRef.current = true;
      if (activeDayIdx === 0) return;
    }
    const targetLeft =
      activePill.offsetLeft - strip.clientWidth / 2 + activePill.offsetWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeDayIdx, days.length]);

  const handleAnimatedMoveStop = (stopIdx: number, direction: -1 | 1) => {
    onMoveStop(activeDayIdx, stopIdx, direction);
  };

  const handleAnimatedOptimize = () => {
    onOptimizeDay(activeDayIdx);
  };

  const handleAnimatedUndoOptimize = () => {
    onUndoOptimize(activeDayIdx);
  };

  const handleAnimatedRemoveStop = (placeId: string, stopIdx: number) => {
    const key = `${activeDay.id}-${placeId}`;
    if (exitingStopKeys[key]) return;
    setExitingStopKeys((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      onRemoveStop(activeDayIdx, stopIdx);
      setExitingStopKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, 140);
  };

  const isSearchActive = searchQuery.trim().length > 0;

  const handleGenerateAiPlan = async (overridePrompt?: string) => {
    const rawPrompt = overridePrompt !== undefined ? overridePrompt : aiPrompt;
    const trimmedPrompt = rawPrompt.trim();

    if (overridePrompt === undefined) {
      if (trimmedPrompt.length === 0) {
        setAiError('empty');
        aiInputRef.current?.focus();
        return;
      }
      if (!/[\p{L}\p{N}]/u.test(trimmedPrompt)) {
        setAiError('invalid');
        aiInputRef.current?.focus();
        return;
      }
    }

    const promptToUse = trimmedPrompt || presets[0];
    if (aiLoading) return;
    setAiError(null);
    setAiLoading(true);

    try {
      const response = await fetch('/api/ai-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToUse.slice(0, 240),
          daysCount: aiDaysCount,
          lang,
          country: activeCountry,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          source?: 'ai' | 'fallback';
          summary?: string;
          days?: { title?: string; placeIds?: unknown; stops?: unknown }[];
        };
        if (Array.isArray(data.days) && data.days.length > 0) {
          const validDays = validateAiItineraryDays(
            data.days,
            aiDaysCount,
            getPlace,
            ALL_PLACES
          );
          if (validDays.length > 0) {
            const summary = (data.summary || '').trim() || promptToUse;
            const resolvedSource: 'ai' | 'fallback' =
              data.source === 'fallback' ? 'fallback' : 'ai';
            setAiLastResult({ source: resolvedSource, summary });
            onApplyAiItinerary(validDays, summary, resolvedSource);
            return;
          }
        }
      }
    } catch {
      // Network/serverless fallback handled cleanly below
    } finally {
      setAiLoading(false);
    }

    const fallback = generateSmartOfflineItinerary(
      promptToUse,
      aiDaysCount,
      ALL_PLACES,
      ALL_PROVINCES,
      getPlace,
      lang,
      activeCountry
    );
    setAiLastResult({ source: 'fallback', summary: fallback.summary });
    onApplyAiItinerary(fallback.days, fallback.summary, 'fallback');
  };

  return (
    <section className="route-experience space-y-5" data-experience-scene="journey" data-scene-index="03" data-scene-label="03 / JOURNEY LOG">
      {/* AI Route Planner Card */}
      <div
        data-testid="ai-planner-card"
        className="planner-box boarding-pass-panel ios-glass-card rounded-[24px] p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-sky-600 to-blue-700 text-white shadow-sm">
              <Bot className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {copy.aiPlannerTitle}
              </h2>
            </div>
          </div>

          {aiLastResult && (
            <span
              data-testid="ai-planner-source-badge"
              className={`text-[11px] font-bold tracking-tight ${
                aiLastResult.source === 'ai' ? 'text-blue-700' : 'text-sky-700'
              }`}
            >
              {aiLastResult.source === 'ai'
                ? copy.aiPlannerGeminiBadge
                : copy.aiPlannerFallbackBadge}
            </span>
          )}
        </div>

        {/* Preset Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setAiPrompt(preset);
                setAiError(null);
                void handleGenerateAiPlan(preset);
              }}
              className="glass-subsurface glass-interactive glass-elastic min-h-[44px] rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 hover:text-blue-700"
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            ref={aiInputRef}
            type="text"
            data-testid="ai-planner-input"
            aria-label={copy.aiPlannerTitle}
            aria-invalid={Boolean(aiError)}
            aria-describedby={aiError ? 'ai-planner-error-msg' : undefined}
            maxLength={240}
            value={aiPrompt}
            onChange={(event) => {
              setAiPrompt(event.target.value);
              if (aiError) setAiError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void handleGenerateAiPlan();
              }
            }}
            placeholder={
              activeCountry === 'RU'
                ? copy.aiPlannerPlaceholderRussia
                : activeCountry === 'JP'
                  ? copy.aiPlannerPlaceholderJapan
                  : activeCountry === 'SG'
                    ? copy.aiPlannerPlaceholderSingapore
                    : activeCountry === 'HK'
                      ? copy.aiPlannerPlaceholderHongKong
                      : activeCountry === 'MO'
                        ? copy.aiPlannerPlaceholderMacau
                        : activeCountry === 'TW'
                          ? copy.aiPlannerPlaceholderTaiwan
                          : activeCountry === 'TH'
                            ? copy.aiPlannerPlaceholderThailand
                            : activeCountry === 'VN'
                              ? copy.aiPlannerPlaceholderVietnam
                              : copy.aiPlannerPlaceholder
            }
            className={`glass-subsurface flex-1 min-w-0 min-h-[44px] rounded-[12px] px-3.5 py-2.5 text-xs sm:text-[13px] font-medium text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors duration-150 ${
              aiError
                ? '!border-rose-500 focus:border-rose-600 focus:ring-rose-500/20'
                : 'focus:border-blue-600 focus:ring-blue-600/20'
            }`}
          />

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label={copy.aiPlannerDaysLabel}
              data-testid="ai-planner-days-select"
              value={aiDaysCount}
              onChange={(event) => setAiDaysCount(Number(event.target.value) || 2)}
              className="glass-subsurface min-h-[44px] rounded-[12px] px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {formatDayLabel(lang, n)} ({n})
                </option>
              ))}
            </select>

            <button
              type="button"
              data-action="generate-ai-plan"
              disabled={aiLoading}
              onClick={() => void handleGenerateAiPlan()}
              className="lg-cta-sky glass-interactive glass-elastic min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-[12px] px-4 py-2 text-xs font-bold whitespace-nowrap disabled:opacity-60"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{copy.aiPlannerGenerating}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{copy.aiPlannerGenerate}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {aiError && (
          <p
            id="ai-planner-error-msg"
            role="alert"
            data-testid="ai-planner-error"
            className="rounded-[12px] border border-rose-300/85 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
          >
            {aiError === 'empty' ? copy.aiPlannerEmptyError : copy.aiPlannerInvalidError}
          </p>
        )}

        {aiLoading && (
          <div
            data-testid="ai-planner-skeleton"
            aria-live="polite"
            className="glass-subsurface-subtle rounded-[16px] p-3.5 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
              <span>{copy.aiPlannerSkeletonText}</span>
            </div>
            <div className="space-y-2">
              <div className="glass-skeleton h-10 w-full rounded-[12px]" />
              <div className="glass-skeleton h-10 w-5/6 rounded-[12px]" />
            </div>
          </div>
        )}

        {!aiLoading && aiLastResult?.summary && (
          <div
            data-testid="ai-planner-summary"
            className="glass-subsurface-subtle rounded-[12px] px-3.5 py-2.5 space-y-1 text-xs"
          >
            <p className="font-semibold text-slate-800">{aiLastResult.summary}</p>
            {aiLastResult.source === 'fallback' && (
              <p
                data-testid="ai-planner-fallback-notice"
                className="text-[11px] font-medium text-sky-800"
              >
                {activeCountry === 'RU'
                  ? copy.aiPlannerFallbackNoticeRussia
                  : activeCountry === 'JP'
                    ? copy.aiPlannerFallbackNoticeJapan
                    : activeCountry === 'SG'
                      ? copy.aiPlannerFallbackNoticeSingapore
                      : activeCountry === 'HK'
                        ? copy.aiPlannerFallbackNoticeHongKong
                        : activeCountry === 'MO'
                          ? copy.aiPlannerFallbackNoticeMacau
                          : activeCountry === 'TW'
                            ? copy.aiPlannerFallbackNoticeTaiwan
                            : activeCountry === 'TH'
                              ? copy.aiPlannerFallbackNoticeThailand
                              : activeCountry === 'VN'
                                ? copy.aiPlannerFallbackNoticeVietnam
                                : activeCountry === 'PH'
                                  ? copy.aiPlannerFallbackNotice
                                  : copy.aiPlannerFallbackNotice}
              </p>
            )}
          </div>
        )}
      </div>

        <div
          className={`planner-box ios-glass-card glass-popover-host rounded-[24px] p-4 sm:p-6 !overflow-visible ${
            calendarPopoverOpen ? 'z-30' : 'z-10'
          }`}
        >
          <span aria-hidden="true" className="glass-host-surface glass-host-surface-card" />
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/75">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {copy.step2}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 tabular-nums">
              {activeDayLabel}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-action="copy-share-link"
              onClick={onCopyShareLink}
              className="glass-subsurface glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-blue-700 whitespace-nowrap"
            >
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              <span>{copy.copyShareLink}</span>
            </button>
            <button
              type="button"
              data-action="copy-route-code"
              onClick={onCopyShareCode}
              className="glass-subsurface glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-blue-700 whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5 shrink-0" />
              <span>{copy.copyShareCode}</span>
            </button>
            <CalendarExportPopover
              lang={lang}
              days={days}
              activeDayIdx={activeDayIdx}
              tripStartDate={tripStartDate}
              onChangeStartDate={onChangeTripStartDate}
              onExportSuccess={onCalendarExportSuccess}
              onOpenChange={setCalendarPopoverOpen}
              buttonTestId="open-calendar-export"
            />
            <button
              type="button"
              data-action="add-day"
              disabled={days.length >= MAX_ROUTE_DAYS}
              onClick={() => onAddDay(1)}
              className="lg-cta-sky glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>{copy.addDay.replace(/^\+\s*/, '')}</span>
            </button>
          </div>
        </div>

        {/* Day Selector Strip */}
        <div
          ref={dayStripRef}
          className="relative mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {days.map((day, idx) => {
            const isSelected = idx === activeDayIdx;
            const label = formatDayLabel(lang, idx + 1);
            return (
              <div
                key={day.id}
                ref={(el) => {
                  if (el) {
                    dayTabRefs.current.set(idx, el);
                  } else {
                    dayTabRefs.current.delete(idx);
                  }
                }}
                className={`glass-interactive inline-flex items-center rounded-full shrink-0 ${
                  isSelected
                    ? 'lg-refraction lg-chip-active font-bold'
                    : 'day-pill lg-card text-slate-800'
                }`}
              >
                  <button
                    type="button"
                    data-day-tab={idx}
                    onClick={() => onSelectDay(idx)}
                    className="min-h-[44px] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 focus:outline-none"
                  >
                    <span>{label}</span>
                    <span
                      className={`tabular-nums text-[11px] font-bold ${
                        isSelected ? 'text-blue-700' : 'text-slate-600'
                      }`}
                    >
                      · {day.stops.length}
                    </span>
                  </button>
                  {days.length > 1 && (
                    <button
                      type="button"
                      data-delete-day={idx}
                      aria-label={formatCopy(lang, 'deleteDayLabel', { day: label })}
                      onClick={() => onDeleteDay(idx)}
                      className={`mr-1 flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                        isSelected
                          ? 'text-blue-700/80 hover:bg-blue-500/14 hover:text-blue-950'
                          : 'text-slate-500 hover:bg-rose-500/14 hover:text-rose-600'
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Smooth Bulk Add Days Disclosure (subsurface inside card) */}
          <div className="mt-3 glass-subsurface rounded-[16px] px-3.5 py-2 text-xs text-slate-700">
            <button
              type="button"
              aria-expanded={bulkOpen}
              aria-controls="bulk-days-panel"
              onClick={() => setBulkOpen((prev) => !prev)}
              className="w-full min-h-[44px] flex items-center justify-between gap-2 font-semibold text-slate-800 select-none text-left focus:outline-none"
            >
              <span className="inline-flex items-center gap-1.5">
                <CalendarPlus className="h-3.5 w-3.5 text-blue-700" />
                <span>{copy.addDaysMore}</span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-150 ease-out ${
                  bulkOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div
              id="bulk-days-panel"
              aria-hidden={!bulkOpen}
              inert={!bulkOpen}
              className={`smooth-disclosure ${bulkOpen ? 'is-open' : ''}`}
            >
              <div className="smooth-disclosure-inner">
                <div className="pt-2 pb-1 flex flex-wrap items-center gap-2">
                  <label htmlFor="bulk-days-input" className="text-xs font-medium text-slate-700">
                    {copy.addDaysLabel}
                  </label>
                  <input
                    id="bulk-days-input"
                    type="number"
                    min={1}
                    max={14}
                    value={bulkDaysCount}
                    onChange={(event) =>
                      setBulkDaysCount(Math.max(1, Math.min(14, Number(event.target.value) || 1)))
                    }
                    className="glass-subsurface-subtle w-16 min-h-[44px] rounded-[12px] px-2.5 py-1 text-xs font-semibold text-slate-900 tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => onAddDay(bulkDaysCount)}
                    className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] rounded-full px-3.5 py-2 text-xs font-semibold text-blue-700"
                  >
                    +{bulkDaysCount} {copy.addDaysButton}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Search Bar + Smooth Height Results Panel */}
          <div className="mt-4">
            <label htmlFor="route-search-input" className="sr-only">
              {copy.routeSearchTitle}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                id="route-search-input"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={copy.routeSearchPlaceholder}
                className="glass-subsurface w-full min-h-[44px] rounded-[16px] pl-10 pr-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-colors duration-150"
              />
            </div>

            <div
              aria-hidden={!isSearchActive}
              inert={!isSearchActive}
              className={`smooth-disclosure ${isSearchActive ? 'is-open' : ''}`}
            >
              <div className="smooth-disclosure-inner">
                <div className="mt-2 rounded-[16px] glass-subsurface p-2.5 space-y-1.5">
                  {searchResults.length === 0 ? (
                    <p className="py-3 text-center text-xs font-medium text-slate-600">
                      {copy.searchNoResults}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {searchResults.map((place) => {
                        const isAdded = addedPlaceIds.has(place.id);
                        const province = getProvince(place.city);
                        return (
                          <div
                            key={place.id}
                            className="glass-subsurface-subtle flex items-center justify-between gap-2 rounded-[12px] px-3 py-2"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-slate-900">
                                {getPlaceName(place, lang)}
                              </div>
                              <div className="truncate text-[11px] text-slate-600">
                                {getProvinceLabel(province, lang)} ·{' '}
                                {lang === 'ko' ? place.cityKo : place.cityEn}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onAddPlaceToDay(place.id, activeDayIdx)}
                              className={`glass-interactive glass-elastic shrink-0 min-h-[44px] rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                                isAdded ? 'lg-pill-added' : 'lg-cta-sky'
                              }`}
                            >
                              {isAdded ? copy.added : copy.add}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Route Travel Summary & Optimization Controls */}
          {activeDay && activeDay.stops.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              {daySegments.some(Boolean) ? (
                <div
                  data-testid="route-summary-pill"
                  className="inline-flex items-center gap-1.5 py-1.5 text-xs font-semibold text-slate-700 tabular-nums"
                >
                  <Navigation className="h-3.5 w-3.5 text-blue-700" />
                  <span>
                    {formatCopy(lang, 'routeSummaryTotal', {
                      duration: formatTravelDuration(totalTravel.totalMinutes, copy),
                      km: totalTravel.totalDistanceKm,
                    })}
                  </span>
                </div>
              ) : (
                <div />
              )}

              <div className="flex flex-wrap items-center gap-2">
                {canUndoOptimize && (
                  <button
                    type="button"
                    data-action="undo-optimize"
                    onClick={handleAnimatedUndoOptimize}
                    className="lg-card glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{copy.undoOptimize}</span>
                  </button>
                )}

                <button
                  type="button"
                  data-action="optimize-route"
                  disabled={activeDay.stops.length < 3}
                  onClick={handleAnimatedOptimize}
                  className="lg-card glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-blue-700 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{copy.optimizeRoute}</span>
                </button>
              </div>
            </div>
          )}

        {/* Active Day Timeline */}
        <div className="mt-3">
          {!activeDay || activeDay.stops.length === 0 ? (
            <div className="planner-box lg-card rounded-[16px] border-dashed border-slate-300/80 p-8 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-[12px] bg-blue-600/10 text-blue-700">
                <MapPinned className="h-5 w-5" />
              </div>
              <p className="text-sm font-bold text-slate-900">{copy.routeEmpty}</p>
              <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">{copy.routeEmptyHelp}</p>
              <button
                type="button"
                onClick={onGoExplore}
                className="lg-cta-sky glass-interactive glass-elastic mt-4 min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
              >
                <span>{copy.goExplore}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {activeDay.stops.map((stop, stopIdx) => {
                const place = getPlace(stop.placeId);
                if (!place) return null;
                const province = getProvince(place.city);
                const cardKey = `${activeDay.id}-${stop.placeId}`;
                const isExiting = Boolean(exitingStopKeys[cardKey]);
                const segment = daySegments[stopIdx] ?? null;

                return (
                  <div key={cardKey} className="space-y-2">
                    <div
                      data-route-stop={stop.placeId}
                      className={`glass-subsurface stage-enter rounded-[16px] p-4 ${
                        isExiting ? 'stop-card-exiting' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="lg-cta-sky flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white tabular-nums">
                            {stopIdx + 1}
                          </span>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onOpenDetail(place.id)}
                              className="text-left text-[15px] font-bold text-slate-900 hover:text-blue-700 transition-colors"
                            >
                              {getPlaceName(place, lang)}
                            </button>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-600">
                              <span className="font-semibold text-blue-700">
                                {getProvinceLabel(province, lang)}
                                <span aria-hidden="true" className="ml-1.5 font-normal text-slate-400">
                                  ·
                                </span>
                              </span>
                              <span>
                                {lang === 'ko' ? place.cityKo : place.cityEn}
                                <span aria-hidden="true" className="ml-1.5 text-slate-400">
                                  ·
                                </span>
                              </span>
                              <span className="font-medium text-slate-700">
                                {getPlaceCategory(place, lang)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label={copy.moveUp}
                            disabled={stopIdx === 0 || isExiting}
                            onClick={() => handleAnimatedMoveStop(stopIdx, -1)}
                            className="glass-subsurface-subtle glass-interactive glass-elastic flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:text-blue-700 disabled:opacity-35"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={copy.moveDown}
                            disabled={stopIdx === activeDay.stops.length - 1 || isExiting}
                            onClick={() => handleAnimatedMoveStop(stopIdx, 1)}
                            className="glass-subsurface-subtle glass-interactive glass-elastic flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:text-blue-700 disabled:opacity-35"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            data-remove-stop={stop.placeId}
                            aria-label={copy.remove}
                            disabled={isExiting}
                            onClick={() => handleAnimatedRemoveStop(stop.placeId, stopIdx)}
                            className="glass-subsurface-subtle glass-interactive glass-elastic flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-rose-500/14 hover:border-rose-300 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 pl-0 sm:pl-10 space-y-2.5">
                        <StopMemoInput
                          value={stop.note}
                          placeholder={copy.note}
                          onCommit={(nextVal) => onUpdateStopNote(activeDayIdx, stopIdx, nextVal)}
                        />

                        <div className="flex flex-wrap items-center gap-1.5">
                          {getCountryCodeForPlace(place) === 'RU' ? (
                            <>
                              <a
                                href={buildExternalMapUrl('yandex', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-map-link="yandex"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-[#007AFF] hover:border-blue-300"
                              >
                                <span>{copy.yandex}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <a
                                href={buildExternalMapUrl('google', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-map-link="google"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-blue-700 hover:border-blue-300"
                              >
                                <span>{copy.google}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <a
                                href={buildExternalMapUrl('osm', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-map-link="osm"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-800 hover:border-sky-300"
                              >
                                <span>{copy.osm}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </>
                          ) : ['JP', 'SG', 'HK', 'MO', 'TW', 'TH', 'VN'].includes(getCountryCodeForPlace(place)) ? (
                            <>
                              <a
                                href={buildExternalMapUrl('google', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-map-link="google"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-[#007AFF] hover:border-blue-300"
                              >
                                <span>{copy.google}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <a
                                href={buildExternalMapUrl('apple', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-map-link="apple"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-900 hover:border-slate-300"
                              >
                                <span>{copy.apple}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <a
                                href={buildExternalMapUrl('osm', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-map-link="osm"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-800 hover:border-sky-300"
                              >
                                <span>{copy.osm}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </>
                          ) : (
                            <>
                              <a
                                href={buildExternalMapUrl('naver', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:border-emerald-300"
                              >
                                <span>{copy.naver}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <a
                                href={buildExternalMapUrl('kakao', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-amber-800 hover:border-amber-300"
                              >
                                <span>{copy.kakao}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <a
                                href={buildExternalMapUrl('google', place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-blue-700 hover:border-blue-300"
                              >
                                <span>{copy.google}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {segment && stopIdx < activeDay.stops.length - 1 && (
                      <div className="flex flex-col items-center py-0.5" data-testid="route-segment-pill">
                        <div className="h-2 w-px bg-blue-500/35" />
                        <div className="inline-flex items-center gap-1.5 py-0.5 text-[11px] font-semibold text-slate-700 tabular-nums">
                          <ArrowDown className="h-3 w-3 text-blue-700" />
                          <span>
                            {formatCopy(lang, 'travelEstimate', {
                              duration: formatTravelDuration(segment.durationMinutes, copy),
                              km: segment.distanceKm,
                            })}
                          </span>
                        </div>
                        <div className="h-2 w-px bg-blue-500/35" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 2026 Russia Travel Guide Card */}
      {showRussiaGuide && (
        <div
          data-testid="russia-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {RUSSIA_GUIDE_BY_LANG[lang].title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {RUSSIA_GUIDE_BY_LANG[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {RUSSIA_GUIDE_BY_LANG[lang].items.map((item: TravelGuideItem) => (
              <div
                key={item.id}
                className="glass-subsurface rounded-[14px] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2026 Japan Travel Guide Card */}
      {showJapanGuide && (
        <div
          data-testid="japan-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {JAPAN_GUIDE_BY_LANG[lang].title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {JAPAN_GUIDE_BY_LANG[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {JAPAN_GUIDE_BY_LANG[lang].items.map((item) => (
              <div
                key={item.id}
                className="glass-subsurface rounded-[14px] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Singapore Travel Guide Card */}
      {showSingaporeGuide && (
        <div
          data-testid="singapore-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {SINGAPORE_GUIDE_BY_LANG[lang].title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {SINGAPORE_GUIDE_BY_LANG[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SINGAPORE_GUIDE_BY_LANG[lang].items.map((item) => (
              <div
                key={item.id}
                className="glass-subsurface rounded-[14px] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Hong Kong Travel Guide Card */}
      {showHongKongGuide && (
        <div
          data-testid="hongkong-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {HONG_KONG_GUIDE_BY_LANG[lang].title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {HONG_KONG_GUIDE_BY_LANG[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {HONG_KONG_GUIDE_BY_LANG[lang].items.map((item) => (
              <div
                key={item.id}
                className="glass-subsurface rounded-[14px] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Macau Travel Guide Card */}
      {showMacauGuide && (
        <div
          data-testid="macau-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {MACAU_GUIDE_BY_LANG[lang].title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {MACAU_GUIDE_BY_LANG[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {MACAU_GUIDE_BY_LANG[lang].items.map((item) => (
              <div
                key={item.id}
                className="glass-subsurface rounded-[14px] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Taiwan Travel Guide Card */}
      {showTaiwanGuide && (
        <div
          data-testid="taiwan-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {TAIWAN_GUIDE_BY_LANG[lang].title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {TAIWAN_GUIDE_BY_LANG[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TAIWAN_GUIDE_BY_LANG[lang].items.map((item) => (
              <div
                key={item.id}
                className="glass-subsurface rounded-[14px] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Thailand Travel Guide Card */}
      {showThailandGuide && (
        <div
          data-testid="thailand-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {THAILAND_GUIDE_BY_LANG[lang].title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {THAILAND_GUIDE_BY_LANG[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {THAILAND_GUIDE_BY_LANG[lang].items.map((item) => (
              <div
                key={item.id}
                className="glass-subsurface rounded-[14px] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Philippines Travel Guide Card */}
      {showPhilippinesGuide && (
        <div
          data-testid="philippines-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">{PHILIPPINES_GUIDE_BY_LANG[lang].title}</h2>
              <p className="mt-0.5 text-xs text-slate-600">{PHILIPPINES_GUIDE_BY_LANG[lang].subtitle}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PHILIPPINES_GUIDE_BY_LANG[lang].items.map((item) => (
              <div key={item.id} className="glass-subsurface rounded-[14px] p-3.5 space-y-1">
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Vietnam Travel Guide Card */}
      {showVietnamGuide && (
        <div
          data-testid="vietnam-travel-guide"
          className="planner-box ios-glass-card rounded-[24px] p-4 sm:p-6 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] bg-blue-600/12 text-[#007AFF]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {VIETNAM_GUIDE_BY_LANG[lang].title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {VIETNAM_GUIDE_BY_LANG[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {VIETNAM_GUIDE_BY_LANG[lang].items.map((item) => (
              <div
                key={item.id}
                className="glass-subsurface rounded-[14px] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11.5px] leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
