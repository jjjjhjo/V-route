import type { LanguageCode } from '../types/kroute.ts';

export interface CountryTravelGuide {
  title: string;
  subtitle: string;
  items: { id: string; label: string; body: string }[];
}

export const RUSSIA_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: '결제 · 통신(eSIM) · 교통 · 시즌별 핵심 팁',
    items: [
      {
        id: 'payment',
        label: '결제 · 환전',
        body: '해외 발급 Visa·Mastercard는 러시아에서 사용할 수 없습니다. 훼손·낙서 없는 신권 USD 현금을 준비해 허가된 은행·환전소에서 루블로 환전하세요. Mir 결제망은 운영되지만 외국인 관광객의 발급·충전 가능 여부는 제한적이므로 대체 결제수단으로 단정하지 마세요.',
      },
      {
        id: 'telecom',
        label: '통신 · eSIM',
        body: '2026년 현재 외국인의 현지 SIM 계약은 온라인으로 체결할 수 없으며, 통신사 매장에서 여권을 제시하고 Gosuslugi(ESIA) 본인 확인과 통합 생체정보시스템(EBS) 인증을 거쳐야 합니다. 준비 절차에는 SNILS, 인증된 Gosuslugi 계정, 은행에서 등록한 생체정보, 사용할 휴대전화 IMEI가 포함될 수 있고 외국인 명의 번호는 최대 10개입니다. eSIM도 사업자별 계약·인증 조건을 먼저 확인하세요.',
      },
      {
        id: 'transport',
        label: '교통 · 입국',
        body: '도시 이동에는 Yandex Go, 길찾기에는 Yandex Maps·2GIS를 활용하고, 장거리 열차는 RZD 공식 채널에서 예매하세요. 숙소에서 받은 거주지 등록 확인서와 오프라인 지도·대체 연락 수단을 보관하세요.',
      },
      {
        id: 'season',
        label: '시즌 팁',
        body: '겨울에는 보온 내의·중간 보온층·방풍 방수 외투를 겹쳐 입고 미끄럼 방지 방한화를 준비하세요. 외출 시 여권과 숙소에서 발급한 거주지 등록 확인서를 휴대하세요.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Payments, eSIM Rules, Rail Transit & Seasons',
    items: [
      {
        id: 'payment',
        label: 'Cash & FX',
        body: 'Cards issued outside Russia on Visa or Mastercard are not usable there. Bring clean, undamaged USD banknotes and exchange them at licensed banks or exchange offices. The Mir network exists, but foreign visitors may not be able to obtain or fund a Mir card.',
      },
      {
        id: 'telecom',
        label: 'Telecom & eSIM',
        body: 'As of 2026, foreign nationals cannot conclude a Russian mobile-service contract online. They must present a passport at an operator store and pass identity checks through Gosuslugi/ESIA and the Unified Biometric System. The process may require SNILS, a verified Gosuslugi account, bank-registered biometrics and the IMEI of the device that will use the SIM; the limit is 10 numbers per foreign national. Check the operator’s eSIM and registration rules before relying on it.',
      },
      {
        id: 'transport',
        label: 'Rail & Docs',
        body: 'Use Yandex Go for rides, Yandex Maps or 2GIS for navigation, and the official RZD channels for intercity train tickets. Keep your accommodation-registration document, offline maps, and a backup way to contact your host.',
      },
      {
        id: 'season',
        label: 'Seasons',
        body: 'In winter, layer thermal basewear, insulating mid-layers, and a windproof waterproof shell; wear grippy insulated boots. Carry your passport and accommodation-registration document when required.',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: '決済・通信(eSIM)・鉄道・季節の重要ポイント',
    items: [
      {
        id: 'payment',
        label: '決済・両替',
        body: '海外発行のVisa/Mastercardは利用できません。状態のよい新券USDを用意し、認可された銀行・両替所でルーブルに交換してください。Mirは国内決済網ですが、旅行者がカードを発行・入金できるとは限りません。',
      },
      {
        id: 'telecom',
        label: '通信・eSIM',
        body: '2026年現在、外国人の現地SIM契約はオンラインではできず、通信会社の店舗でパスポートを提示し、Gosuslugi/ESIAと統合生体認証システムによる本人確認が必要です。SNILS、認証済みアカウント、銀行で登録した生体情報、利用端末のIMEIが求められる場合があり、外国人名義の番号は最大10件です。eSIMの契約・認証条件は事業者に事前確認してください。',
      },
      {
        id: 'transport',
        label: '鉄道・滞在',
        body: '移動にはYandex Go、地図にはYandex Mapsや2GIS、長距離列車にはRZD公式サイトを利用しましょう。宿泊施設から受け取った滞在登録書類、オフライン地図、予備の連絡手段を保管してください。',
      },
      {
        id: 'season',
        label: '季節ガイド',
        body: '冬は保温インナー、保温ミドルレイヤー、防風・防水アウターを重ね、滑りにくい防寒靴を履きましょう。外出時はパスポートと宿泊先の滞在登録書類を携帯してください。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'Pagos, eSIM, Trenes y Temporadas',
    items: [
      {
        id: 'payment',
        label: 'Efectivo y Cambio',
        body: 'Las tarjetas Visa/Mastercard emitidas fuera de Rusia no funcionan. Lleva billetes USD nuevos y sin daños, y cambia en bancos o casas de cambio autorizados. La red Mir existe, pero los visitantes extranjeros pueden no conseguir una tarjeta.',
      },
      {
        id: 'telecom',
        label: 'Telecom y eSIM',
        body: 'En 2026, los extranjeros no pueden contratar una línea móvil rusa por Internet: deben presentar el pasaporte en una tienda del operador y validar su identidad mediante Gosuslugi/ESIA y el Sistema Biométrico Unificado. El trámite puede requerir SNILS, una cuenta verificada, biometría registrada en un banco y el IMEI del dispositivo; el límite es de 10 números por extranjero. Confirma con el operador las condiciones para eSIM y el registro.',
      },
      {
        id: 'transport',
        label: 'Tren y Registro',
        body: 'Usa Yandex Go para viajes, Yandex Maps o 2GIS para orientarte y los canales oficiales de RZD para trenes. Guarda el comprobante de registro del alojamiento, mapas sin conexión y un medio alternativo de contacto.',
      },
      {
        id: 'season',
        label: 'Temporadas',
        body: 'En invierno, combina ropa térmica, capas aislantes y una capa exterior cortaviento e impermeable; usa botas antideslizantes. Lleva el pasaporte y el justificante de registro de alojamiento cuando corresponda.',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: '支付换汇 · 通讯eSIM · 铁路交通 · 季节攻略',
    items: [
      {
        id: 'payment',
        label: '现金 · 换汇',
        body: '境外发行的Visa/Mastercard在俄罗斯无法使用。请携带崭新、无破损的美元纸币，并在持牌银行或兑换点换卢布。Mir网络仍在运营，但外国游客未必能办理或充值Mir卡。',
      },
      {
        id: 'telecom',
        label: '通讯 · eSIM',
        body: '截至2026年，外国人不能通过互联网办理俄罗斯本地手机通信合同，须到运营商门店出示护照，并通过Gosuslugi/ESIA及统一生物识别系统核验身份。办理时可能需要SNILS、已验证账户、在银行登记的生物信息及使用设备的IMEI；每位外国人最多可登记10个号码。请提前向运营商确认eSIM的合同和认证要求。',
      },
      {
        id: 'transport',
        label: '交通 · 登记',
        body: '市内打车可用Yandex Go，导航可用Yandex Maps或2GIS，城际火车请通过RZD官方渠道购票。请保存住宿登记文件、离线地图和备用联系方式。',
      },
      {
        id: 'season',
        label: '季节建议',
        body: '冬季请采用保暖内层、隔热中层和防风防水外层的分层穿法，穿防滑保暖鞋。按规定随身携带护照和住宿登记文件。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Оплата, связь и eSIM, поезда, сезоны',
    items: [
      {
        id: 'payment',
        label: 'Оплата и обмен',
        body: 'Карты Visa/Mastercard, выпущенные за пределами России, не работают. Возьмите новые неповреждённые купюры USD и меняйте деньги в лицензированных банках или обменных пунктах. Сеть Mir действует, но туристу может быть недоступно оформление или пополнение карты.',
      },
      {
        id: 'telecom',
        label: 'Связь и eSIM',
        body: 'По состоянию на 2026 год иностранцы не могут заключить договор на российскую SIM-карту через интернет: нужно лично предъявить паспорт в салоне оператора и пройти проверку через Gosuslugi/ESIA и Единую биометрическую систему. Могут потребоваться SNILS, подтверждённая учётная запись, биометрия, зарегистрированная в банке, и IMEI устройства; лимит — 10 номеров на иностранца. Уточните у оператора порядок оформления eSIM.',
      },
      {
        id: 'transport',
        label: 'Транспорт и учёт',
        body: 'Для поездок используйте Yandex Go, для навигации — Yandex Maps или 2GIS, а билеты на поезда покупайте через официальные каналы RZD. Сохраните документ о регистрации проживания, офлайн-карты и запасной способ связи.',
      },
      {
        id: 'season',
        label: 'Сезоны',
        body: 'Зимой надевайте термобельё, утепляющий средний слой и ветрозащитную непромокаемую верхнюю одежду; выбирайте нескользящую тёплую обувь. Носите паспорт и документ о регистрации проживания, когда это требуется.',
      },
    ],
  },
};

export const JAPAN_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: '2026 면세 리펀드 개편 · Visit Japan Web · 교통 IC카드',
    items: [
      {
        id: 'taxfree',
        label: '2026 면세 개편',
        body: '2026년 11월 1일부터 매장에서 세금 포함 금액을 결제한 뒤 출국 시 환급받는 방식으로 바뀌었습니다. 동일 매장에서 하루 세전 5,000엔 이상 구매해야 하며, 구매 후 90일 이내 출국할 때 공항·항만의 세관 단말기에 여권을 제시하세요. 추가 검사가 표시되면 구매품을 세관에 보여야 하며, 일본에서 소비한 소모품은 환급 대상에서 제외됩니다.',
      },
      {
        id: 'entry',
        label: 'Visit Japan Web',
        body: 'Visit Japan Web에서 입국심사·세관신고 정보를 미리 등록하고 통합 QR을 준비하면 입국 절차가 편리합니다. 등록은 무료이며, 항공사·입국 당국의 최신 안내도 출발 전에 확인하세요.',
      },
      {
        id: 'transit',
        label: 'IC카드 · 현금',
        body: 'Suica·PASMO·ICOCA(모바일 Welcome Suica 또는 Apple 지갑)로 전국 전철과 편의점을 간편하게 이용하세요. 다만 소규모 식당·신사·지방 버스에서는 엔화 현금(지폐·동전)이 여전히 필요할 수 있습니다.',
      },
      {
        id: 'etiquette',
        label: '시즌 · 매너',
        body: '3~4월 벚꽃 시즌과 11월 단풍 시즌은 전망대·인기 사찰·신칸센 좌석을 최소 2~4주 전 사전 예매하세요. 도심 보행 중 흡연 금지와 개인 쓰레기 되가져가기, 대중교통 내 통화 자제를 지키는 것이 좋습니다.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Nov 2026 Tax-Free Overhaul · Visit Japan Web · IC Cards & Etiquette',
    items: [
      {
        id: 'taxfree',
        label: '2026 Tax-Free Rules',
        body: 'Since November 1, 2026, shoppers pay tax-inclusive prices and receive the consumption-tax equivalent after departure customs confirmation. Eligible purchases total at least ¥5,000 before tax per store per day. Within 90 days of purchase, present your passport at an airport or seaport customs terminal; if selected, show the goods for inspection. Consumables used in Japan are not eligible for the refund.',
      },
      {
        id: 'entry',
        label: 'Visit Japan Web',
        body: 'Register your immigration and customs information on Visit Japan Web before travel and prepare the unified QR code. The service is free; check current airline and immigration instructions before departure.',
      },
      {
        id: 'transit',
        label: 'IC Cards & Cash',
        body: 'Use mobile Suica / Welcome Suica / PASMO / ICOCA (Apple Wallet or physical card) on trains, subways, and konbini. Keep ¥5,000–¥10,000 in yen cash handy for shrines and small eateries.',
      },
      {
        id: 'etiquette',
        label: 'Seasons & Manners',
        body: 'Reserve cherry blossom (Mar–Apr) and autumn foliage (Nov) observatories and Shinkansen seats early. Carry a small pouch for trash, avoid eating while walking on narrow lanes, and keep trains quiet.',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: '2026年11月免税制度改正 · Visit Japan Web · 交通系ICカード',
    items: [
      {
        id: 'taxfree',
        label: '2026年 免税改正',
        body: '2026年11月1日から、店頭で税込価格を支払い、出国時の税関確認後に消費税相当額が還付される方式になりました。対象購入額は同一店舗・同一日で税抜5,000円以上です。購入から90日以内の出国時に空港・港の税関端末でパスポートを提示し、検査対象になった場合は商品も提示してください。日本国内で消費した消耗品は対象外です。',
      },
      {
        id: 'entry',
        label: 'Visit Japan Web',
        body: '出発前にVisit Japan Webで入国審査・税関申告の統合QRコードを用意しておくとスムーズです（2026年時点ではJESTAは未導入で従来通りの入国手続きとなります）。',
      },
      {
        id: 'transit',
        label: 'ICカード・現金',
        body: 'Suica・PASMO・ICOCA（モバイルSuica/Appleウォレット含む）があれば全国の鉄道やコンビニ決済が快適です。寺社や個人飲食店用に少額の現金も携行しましょう。',
      },
      {
        id: 'etiquette',
        label: '季節・マナー',
        body: '3〜4月の桜と11月の紅葉シーズンは展望台や新幹線指定席の事前予約が安心です。ゴミ袋の持参と電車内での静かなマナーを心がけましょう。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'Reforma Tax-Free Nov 2026 · Visit Japan Web · Tarjetas IC',
    items: [
      {
        id: 'taxfree',
        label: 'Tax-Free 2026',
        body: 'Desde el 1 de noviembre de 2026, se paga el precio con impuestos incluidos y el impuesto equivalente se devuelve tras la verificación aduanera al salir. La compra elegible debe sumar al menos ¥5.000 antes de impuestos por tienda y día. Dentro de los 90 días desde la compra, presenta el pasaporte en el terminal aduanero del aeropuerto o puerto; si se requiere inspección, muestra los artículos. Los consumibles utilizados en Japón no son elegibles.',
      },
      {
        id: 'entry',
        label: 'Visit Japan Web',
        body: 'Genera tu código QR unificado de inmigración y aduanas en Visit Japan Web antes del vuelo (JESTA aún no se aplica en 2026).',
      },
      {
        id: 'transit',
        label: 'Tarjetas IC y Efectivo',
        body: 'Carga Suica, PASMO o ICOCA (digital en Apple Wallet o física) para metro y trenes, y lleva algo de yenes en efectivo para templos y pequeños locales.',
      },
      {
        id: 'etiquette',
        label: 'Temporadas',
        body: 'Reserva con antelación miradores y Shinkansen en sakura (mar–abr) u otoño (nov). Guarda tus residuos hasta encontrar papeleras y mantén silencio en trenes.',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: '2026年11月退税新规 · Visit Japan Web · 交通IC卡',
    items: [
      {
        id: 'taxfree',
        label: '2026退税新政',
        body: '自2026年11月1日起，日本改为离境后退税：购物时先支付含税价，海关确认携带商品离境后再退还相当于消费税的金额。同一商店同一天的合格购物金额须达到税前5,000日元。购买后90天内离境时，在机场或港口海关终端出示护照；如被抽查，还须出示商品。在日本境内已使用的消耗品不符合退税条件。',
      },
      {
        id: 'entry',
        label: 'Visit Japan Web',
        body: '起飞前在Visit Japan Web申领入境与海关二合一二维码即可快速通关（2026年暂未实施JESTA电子许可）。',
      },
      {
        id: 'transit',
        label: '交通卡 · 现金',
        body: '推荐使用Apple Wallet绑定Suica/PASMO/ICOCA或Welcome Suica畅行全日本轨道交通；部分神社门票及老字号小店仍需备好少量日元现金。',
      },
      {
        id: 'etiquette',
        label: '花季 · 礼仪',
        body: '3–4月樱花季及11月红叶季请尽早预订展望台与新干线指定席。街头少设垃圾桶建议自备小袋，并在电车内保持轻声。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Реформа Tax-Free с 1 нояб. 2026 · Visit Japan Web · Карты IC',
    items: [
      {
        id: 'taxfree',
        label: 'Tax-Free 2026',
        body: 'С 1 ноября 2026 года покупатель платит цену с налогом, а сумма, эквивалентная налогу на потребление, возвращается после таможенного подтверждения вывоза. Минимальная сумма подходящих покупок — 5 000 иен без налога в одном магазине за день. В течение 90 дней после покупки предъявите паспорт на таможенном терминале аэропорта или морского порта; при дополнительной проверке покажите товары. Расходные товары, использованные в Японии, не подлежат возврату налога.',
      },
      {
        id: 'entry',
        label: 'Visit Japan Web',
        body: 'Оформите единый QR-код миграции и таможни в Visit Japan Web до вылета (система JESTA в 2026 г. ещё не введена).',
      },
      {
        id: 'transit',
        label: 'IC-карты и наличные',
        body: 'Добавьте Suica, PASMO или ICOCA в Apple Wallet (или Welcome Suica) для транспорта и комбини, но держите немного наличных иен для храмов и небольших кафе.',
      },
      {
        id: 'etiquette',
        label: 'Сезоны и этикет',
        body: 'На цветение сакуры (март–апрель) и осенние клёны (ноябрь) бронируйте смотровые площадки и поезда заранее. Убирайте мусор с собой и соблюдайте тишину в транспорте.',
      },
    ],
  },
};


export const SINGAPORE_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: { title: '여행 팁', subtitle: 'SG Arrival Card · GST 환급 · 교통 · 호커센터 에티켓', items: [
    { id: 'entry', label: 'SG Arrival Card · e-Pass', body: 'SG Arrival Card는 도착일을 포함해 입국 전 3일 이내에 ICA 공식 채널에서 무료 제출하세요. 비자가 아니며, 입국 심사 후 발급되는 e-Pass 안내 이메일을 확인해 체류 허가 정보를 보관하세요.' },
    { id: 'tax', label: 'GST 9% · eTRS 환급', body: 'GST 9%가 부과된 참여 매장에서 구매하고, 동일 GST 등록번호·상호의 영수증 최대 3장을 합산해 같은 날 GST 포함 S$100 이상을 충족하면 eTRS 환급을 신청할 수 있습니다. 구매 시 실물 여권을 제시해 정보를 등록하고, 출국 때 창이 또는 셀레타 공항 키오스크에서 여권과 반출 물품을 확인받으세요. 구매 후 2개월 이내 출국해야 하며 싱가포르에서 소비한 물품·서비스와 숙박은 대상이 아니고, 환급액은 수수료 차감 후 줄어듭니다.' },
    { id: 'transport', label: 'SimplyGo · EZ-Link · Grab', body: 'MRT·버스는 해외 발급 컨택리스 Visa·Mastercard·Amex 또는 EZ-Link로 이용할 수 있습니다. 해외 발급 Visa/Mastercard에는 S$0.60/일 관리 수수료가 적용될 수 있으며 카드사 해외 이용 수수료도 별도일 수 있습니다. Grab은 호출 이동에 활용하세요.' },
    { id: 'etiquette', label: '호커센터 · 공공 에티켓', body: '호커센터에서는 휴지로 자리를 맡는 Chope 문화가 있지만 식사 후 식기·트레이는 지정 반납구에 돌려놓으세요. 대중교통 내 음식·음료 섭취 금지 표지와 지정 흡연구역 규칙을 지키세요.' },
  ] },
  en: { title: 'Travel Tips', subtitle: 'SG Arrival Card · GST Refund · Transit · Hawker Etiquette', items: [
    { id: 'entry', label: 'SG Arrival Card & e-Pass', body: 'Submit the free SG Arrival Card through official ICA channels within 3 days before arrival, including the arrival date. It is not a visa. After immigration, check the e-Pass notification email and keep your stay details.' },
    { id: 'tax', label: '9% GST & eTRS Refund', body: 'Singapore’s GST rate is 9%. At participating retailers, eligible goods may qualify when same-day receipts (up to three) from the same shop name and GST registration number total at least S$100 including GST. Show your physical passport at purchase for the retailer to record your details, then apply at an eTRS kiosk when departing through Changi or Seletar Airport within two months. Present the goods and passport if requested. Goods consumed in Singapore, services and accommodation are excluded; the refund is reduced by handling fees.' },
    { id: 'transport', label: 'SimplyGo, EZ-Link & Grab', body: 'Use contactless foreign-issued Visa, Mastercard or American Express cards, or an EZ-Link card, on MRT and buses. A S$0.60 daily admin fee may apply to foreign-issued Visa/Mastercard, in addition to issuer fees. Use Grab for ride-hailing.' },
    { id: 'etiquette', label: 'Hawker Centres & Public Rules', body: 'At hawker centres, a tissue pack may be used to chope a seat, but return trays and crockery to designated stations. Observe no-eating/no-drinking rules on public transport and smoke only in designated areas.' },
  ] },
  ja: { title: '旅行のヒント', subtitle: 'SG Arrival Card・GST還付・交通・ホーカー文化', items: [
    { id: 'entry', label: 'SG Arrival Card・e-Pass', body: '到着日を含む入国前3日以内に、ICA公式窓口から無料のSG Arrival Cardを提出してください。ビザではありません。入国審査後に届くe-Passの案内メールを確認し、滞在許可情報を保管しましょう。' },
    { id: 'tax', label: 'GST 9%・eTRS還付', body: 'GST税率は9%です。参加店舗で購入し、同じ店舗名・GST登録番号の同日レシート最大3枚を合算して税込S$100以上などの条件を満たすと、対象商品のeTRS還付を申請できます。購入時に実物のパスポートを提示して情報を登録し、購入から2か月以内にチャンギまたはセレター空港から出国する際、キオスクで手続きしてください。商品とパスポートの提示を求められる場合があります。シンガポール国内で消費した商品、サービス、宿泊は対象外で、手数料が差し引かれます。' },
    { id: 'transport', label: 'SimplyGo・EZ-Link・Grab', body: 'MRT・バスでは海外発行のタッチ決済Visa・Mastercard・American Express、またはEZ-Linkを利用できます。海外発行Visa/Mastercardには1日S$0.60の手数料がかかる場合があり、カード会社の海外手数料も別途発生することがあります。' },
    { id: 'etiquette', label: 'ホーカー・公共マナー', body: 'ホーカーセンターではティッシュで席を取る「チョープ」文化がありますが、食後はトレーや食器を指定場所へ返却してください。公共交通機関の飲食禁止表示と指定喫煙場所のルールを守りましょう。' },
  ] },
  es: { title: 'Consejos de viaje', subtitle: 'SG Arrival Card · Reembolso GST · Transporte · Hawkers', items: [
    { id: 'entry', label: 'SG Arrival Card y e-Pass', body: 'Presenta gratis la SG Arrival Card en los canales oficiales de ICA dentro de los 3 días previos a la llegada, incluido el día de llegada. No es un visado. Tras inmigración, revisa el correo con el e-Pass y conserva los datos de estancia.' },
    { id: 'tax', label: 'GST del 9% y eTRS', body: 'El GST de Singapur es del 9%. En comercios participantes, las compras elegibles pueden optar al reembolso si los recibos del mismo día (hasta tres) del mismo comercio y número de registro GST suman al menos S$100 con GST incluido. Muestra el pasaporte físico al comprar para registrar tus datos y solicita el reembolso en un quiosco eTRS al salir por Changi o Seletar dentro de los dos meses siguientes. Presenta los artículos y el pasaporte si te lo solicitan. No se incluyen bienes consumidos en Singapur, servicios ni alojamiento; se descuentan comisiones.' },
    { id: 'transport', label: 'SimplyGo, EZ-Link y Grab', body: 'Paga el MRT y los autobuses con tarjetas extranjeras contactless Visa, Mastercard o American Express, o con EZ-Link. Las Visa/Mastercard extranjeras pueden tener una tasa administrativa de S$0,60 al día, además de cargos del emisor. Grab sirve para pedir transporte.' },
    { id: 'etiquette', label: 'Hawkers y normas públicas', body: 'En los hawker centres se puede reservar sitio con un paquete de pañuelos (chope), pero devuelve bandejas y vajilla a los puntos indicados. Respeta la prohibición de comer y beber en el transporte público y fuma solo en zonas designadas.' },
  ] },
  zh: { title: '旅行贴士', subtitle: 'SG Arrival Card · GST退税 · 交通 · 熟食中心礼仪', items: [
    { id: 'entry', label: 'SG Arrival Card 与 e-Pass', body: '请在抵达日前3天内（含抵达当天）通过新加坡移民局ICA官方渠道免费提交SG Arrival Card。它不是签证。入境审查后请查看e-Pass通知邮件并保存停留许可信息。' },
    { id: 'tax', label: '9% GST 与 eTRS退税', body: '新加坡GST税率为9%。在参与计划的商店购物，同一店名及GST注册号的同日收据最多3张可合并计算，含税金额达到S$100等条件后，符合资格的商品可申请eTRS退税。购买时须出示实体护照以登记资料，并在购买后两个月内从樟宜或实里达机场离境时通过自助终端办理；如被要求，须出示商品和护照。在新加坡境内已消费的商品、服务和住宿不适用，退款会扣除手续费。' },
    { id: 'transport', label: 'SimplyGo、EZ-Link 与 Grab', body: '搭乘地铁和公交可使用境外发行的Visa、Mastercard、American Express非接触式银行卡或EZ-Link。境外Visa/Mastercard可能收取每日S$0.60管理费，发卡行费用另计；叫车可使用Grab。' },
    { id: 'etiquette', label: '熟食中心与公共礼仪', body: '熟食中心常用纸巾包占位（Chope），用餐后请把托盘和餐具送回指定回收处。遵守公共交通内禁止饮食的标识，并仅在指定区域吸烟。' },
  ] },
  ru: { title: 'Советы путешественникам', subtitle: 'SG Arrival Card · Возврат GST · Транспорт · Хоукеры', items: [
    { id: 'entry', label: 'SG Arrival Card и e-Pass', body: 'Бесплатно подайте SG Arrival Card через официальные каналы ICA в течение 3 дней до прибытия, включая день прибытия. Это не виза. После паспортного контроля проверьте письмо с уведомлением e-Pass и сохраните сведения о разрешённом пребывании.' },
    { id: 'tax', label: 'GST 9% и возврат eTRS', body: 'Ставка GST в Сингапуре составляет 9%. Покупки подходящих товаров в участвующих магазинах могут подпадать под eTRS, если сумма чеков за один день (до трёх) от магазина с тем же названием и номером GST-регистрации составляет не менее S$100 с налогом. При покупке предъявите оригинал паспорта для регистрации данных; оформите возврат в киоске eTRS при вылете из Чанги или Селетара в течение двух месяцев после покупки. По запросу предъявите товары и паспорт. Товары, потреблённые в Сингапуре, услуги и проживание не подходят; из возврата удерживается комиссия.' },
    { id: 'transport', label: 'SimplyGo, EZ-Link и Grab', body: 'В метро и автобусах используйте бесконтактные иностранные карты Visa, Mastercard или American Express либо EZ-Link. Для иностранных Visa/Mastercard может взиматься сбор S$0,60 в день помимо комиссии банка-эмитента. Grab подходит для заказа поездок.' },
    { id: 'etiquette', label: 'Хоукер-центры и правила', body: 'В хоукер-центрах место иногда занимают пачкой салфеток («chope»), но подносы и посуду после еды возвращайте в специальные пункты. Соблюдайте запрет на еду и напитки в общественном транспорте и курите только в разрешённых местах.' },
  ] },
};

export const HONG_KONG_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: '옥토퍼스 카드 · 결제 · 차찬탱 예절 · 날씨·어댑터',
    items: [
      {
        id: 'octopus',
        label: '옥토퍼스 · 공항철도(AEL)',
        body: '모바일 옥토퍼스(Apple Pay·Octopus for Tourists 앱) 또는 실물 카드를 준비하면 MTR, 트램(딩딩), 스타페리, 편의점과 대부분 로컬 식당에서 편리하게 결제할 수 있습니다. 첵랍콕 공항에서 시내까지는 공항철도(AEL)로 24분이며 2~4인 단체권 할인도 유용합니다.',
      },
      {
        id: 'payment',
        label: '결제 · 소액 현금',
        body: '백화점과 호텔은 해외 Visa·Mastercard를 받지만, 재래시장·노점·일부 노포 완탕면집과 택시는 여전히 홍콩달러(HKD) 현금이나 옥토퍼스만 받는 곳이 많으므로 HK$200~500가량의 소액권을 지참하세요.',
      },
      {
        id: 'dining',
        label: '차찬탱 · 10% 봉사료',
        body: '전통 차찬탱·딤섬집은 피크 시간에 합석(搭檯)이 흔하며 테이블 위 차(茶)는 젓가락·그릇을 헹구는 용도로도 쓰입니다. 일반 레스토랑은 계산서에 10% 봉사료(加一)가 자동 합산되므로 별도 팁은 필요 없습니다.',
      },
      {
        id: 'climate',
        label: '실내 냉방 · 태풍 · 플러그',
        body: '홍콩은 사계절 실내·MTR 냉방이 매우 강하므로 얇은 가디건을 꼭 챙기세요. 5~10월은 스콜과 태풍(시그널 T8 발령 시 페리·케이블카 운행 중단)에 대비해야 하며, 콘센트는 영국식 3구(G타입, 220V)를 사용합니다.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Octopus Card · Payments · Dining Etiquette · Climate & Plugs',
    items: [
      {
        id: 'octopus',
        label: 'Octopus & Airport Express',
        body: 'Set up Mobile Octopus (Apple Pay / Octopus for Tourists app) or pick up a physical card for MTR, trams (Ding Ding), Star Ferry, convenience stores, and casual diners. The Airport Express reaches Central in 24 minutes with group ticket discounts.',
      },
      {
        id: 'payment',
        label: 'Cards & Small Cash',
        body: 'Major malls accept Visa and Mastercard, yet street markets, traditional wonton noodle shops, and many taxis still prefer HKD cash or Octopus. Carry HK$200–500 in smaller HK$20–100 notes.',
      },
      {
        id: 'dining',
        label: 'Cha Chaan Teng & 10% Service',
        body: 'Table sharing (dap toi) is normal during busy hours at classic diners and dim sum halls. Most sit-down restaurants automatically add a 10% service charge to the bill, so extra tipping is unnecessary.',
      },
      {
        id: 'climate',
        label: 'Strong AC, Typhoons & Plugs',
        body: 'Bring a light jacket year-round because malls and trains run strong air-conditioning. From May to October, watch Hong Kong Observatory typhoon signals (T8 suspends ferries and cable cars). Outlets use UK Type G (220V).',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: 'オクトパスカード・決済・茶餐廳マナー・気候と電源',
    items: [
      {
        id: 'octopus',
        label: 'オクトパス・AEL空港線',
        body: 'Apple Payや観光客向けアプリでモバイル版オクトパス、または実物カードを用意するとMTR・トラム・スターフェリー・コンビニがスムーズです。空港快線（AEL）は香港駅まで約24分でグループ割引もあります。',
      },
      {
        id: 'payment',
        label: '決済・少額香港ドル',
        body: '商業施設ではクレジットカードが使えますが、夜市や老舗ワンタン麺店、一部タクシーは香港ドル現金またはオクトパスのみの店が多いため、HK$200〜500ほど少額紙幣を持っておくと安心です。',
      },
      {
        id: 'dining',
        label: '茶餐廳・10%サービス料',
        body: '混雑時の茶餐廳や飲茶店では相席（搭檯）が一般的です。一般レストランは伝票に10%のサービス料（加一）が自動加算されるため、別途チップは不要です。',
      },
      {
        id: 'climate',
        label: '冷房対策・台風・コンセント',
        body: '屋内や電車は冷房が強いため薄手の上着が必須です。5〜10月は急な雨や台風警報（シグナルT8でフェリーやロープウェイ運休）に注意し、電源はBF（G）タイプ220V変換プラグをご用意ください。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'Tarjeta Octopus · Pagos · Cha Chaan Teng · Clima y Enchufes',
    items: [
      {
        id: 'octopus',
        label: 'Octopus y Airport Express',
        body: 'Activa Octopus móvil (Apple Pay / app para turistas) o compra la tarjeta física para usar MTR, tranvía, Star Ferry y comercios locales. El Airport Express conecta el aeropuerto con Central en 24 minutos.',
      },
      {
        id: 'payment',
        label: 'Efectivo HKD y Tarjetas',
        body: 'Aunque los centros comerciales aceptan Visa y Mastercard, muchos puestos callejeros, locales de wonton y taxis solo admiten efectivo HKD o Octopus. Conviene llevar billetes pequeños (HK$200–500).',
      },
      {
        id: 'dining',
        label: 'Cha Chaan Teng y 10% Servicio',
        body: 'Compartir mesa en horas punta es habitual en los cha chaan teng tradicionales. La mayoría de restaurantes añaden un 10% por servicio en la factura, por lo que no hace falta dejar propina adicional.',
      },
      {
        id: 'climate',
        label: 'Aire acondicionado, Tifones y Tipo G',
        body: 'Lleva siempre una prenda ligera por el aire acondicionado intenso en interiores. De mayo a octubre consulta las alertas de tifón del Observatorio (con señal T8 paran ferris y teleféricos); los enchufes son tipo G (220V).',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: '八达通 · 支付现金 · 茶餐厅礼仪 · 天气与插头',
    items: [
      {
        id: 'octopus',
        label: '八达通 · 机场快线',
        body: '建议通过旅客版八达通 App（或 Apple 钱包）开通手机八达通，乘地铁、叮叮车、天星小轮及便利店消费一卡搞定。机场快线约24分钟直达中环，多人同行可购团体优惠票。',
      },
      {
        id: 'payment',
        label: '支付与小额港币',
        body: '大型商场支持国际信用卡及移动支付，但街市、老字号云吞面店和部分出租车仍只收港币现金或八达通，建议随身备好约 HK$200–500 的中小面额现钞。',
      },
      {
        id: 'dining',
        label: '茶餐厅拼桌 · 加一服务费',
        body: '繁忙时段在传统茶餐厅和茶楼“搭台”（拼桌）十分常见。大部分餐厅账单已自动包含 10% 服务费（加一），一般无需额外付小费。',
      },
      {
        id: 'climate',
        label: '冷气保暖 · 台风 · 英标插头',
        body: '香港室内与地铁冷气极足，四季出行都建议随身带薄外套。5–10月需留意天文台台风信号（8号风球期间渡轮及缆车停航）；电源为英标三脚 G 型插头（220V）。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Карта Octopus · Оплата · Этикет кафе · Климат и розетки',
    items: [
      {
        id: 'octopus',
        label: 'Octopus и Airport Express',
        body: 'Установите мобильную карту Octopus (Apple Pay / приложение для туристов) или возьмите пластиковую карту для метро MTR, трамваев, парома Star Ferry и магазинов. Поезд Airport Express доезжает до Централа за 24 минуты.',
      },
      {
        id: 'payment',
        label: 'Наличные HKD и карты',
        body: 'Крупные ТЦ принимают Visa и Mastercard, но уличные рынки, традиционные лапшичные и многие такси часто берут только наличные HKD или Octopus — носите мелкие купюры на HK$200–500.',
      },
      {
        id: 'dining',
        label: 'Чачаньтэны и 10% за сервис',
        body: 'В традиционных кафе чачаньтэн в часы пик принято подсаживаться за свободные места к другим гостям. Большинство ресторанов включают 10% за обслуживание в счёт автоматически.',
      },
      {
        id: 'climate',
        label: 'Кондиционеры, тайфуны и розетки',
        body: 'Берите лёгкую кофту круглый год: в метро и торговых центрах очень сильные кондиционеры. С мая по октябрь следите за штормовыми сигналами (при T8 отменяют паромы и фуникулёр); розетки британские Type G (220 В).',
      },
    ],
  },
};

export const MACAU_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: '화폐 1:1 사용 · 무료 셔틀·LRT · 미식 예약 · 출입국·플러그',
    items: [
      {
        id: 'currency',
        label: 'MOP·HKD 1:1 호환 · 마카오 패스',
        body: '마카오 공식 화폐는 파타카(MOP)이지만 대부분 상점·식당·택시에서 홍콩달러(HKD)와 중국 위안화(CNY)가 1:1로 통용됩니다(단 잔돈은 MOP로 돌려주는 경우가 많으며, MOP는 마카오 밖에서 환전이 어렵습니다). 시내버스·경전철(LRT)·편의점은 Macau Pass가 편리합니다.',
      },
      {
        id: 'transit',
        label: '호텔 무료 셔틀 · 타이파 페리',
        body: '마카오 반도·코타이 주요 복합리조트들은 페리 터미널·국경·공항과 도심을 잇는 무료 셔틀버스를 10~15분 간격으로 운행해 이동 경비를 아낄 수 있습니다. 구시가지 골목은 좁아 도보와 LRT, 셔틀 조합이 가장 효율적입니다.',
      },
      {
        id: 'dining',
        label: '매캐니즈·포르투갈 예약 · 에그타르트',
        body: '구시가지 노포와 미쉐린 레스토랑은 주말 점심·저녁 만석이 잦아 1~2주 전 예약을 권장합니다. 마가렛·로드스토우 등 유명 에그타르트와 쿤하 거리 어묵·육포 골목은 오픈 직후나 오후 3~4시 이전 방문 시 대기 줄이 짧습니다.',
      },
      {
        id: 'entry',
        label: '홍콩-마카오 이동 · 전력 어댑터',
        body: '홍콩에서 강주아오 대교(HZMB) 24시간 셔틀버스 또는 셩완·침사추이 고속 페리(약 1시간)로 당일·1박 연계 여행이 가능하며 여권 원본이 필수입니다. 콘센트는 홍콩과 같은 영국식 G타입(220V)을 사용합니다.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'MOP & HKD 1:1 Parity · Free Shuttles · Dining · Crossings & Plugs',
    items: [
      {
        id: 'currency',
        label: 'MOP / HKD 1:1 & Macau Pass',
        body: 'Macau’s currency is the Pataca (MOP), though Hong Kong Dollars (HKD) are widely accepted 1:1 at shops, restaurants, and taxis (change is often given in MOP, which is hard to exchange abroad). Pick up a Macau Pass for public buses and the LRT.',
      },
      {
        id: 'transit',
        label: 'Complimentary Resort Shuttles',
        body: 'Major integrated resorts operate free shuttle buses between ferry terminals, the HZMB port, and Cotai/Peninsula hubs every 10–15 minutes. Combine resort shuttles, the LRT, and walking to navigate narrow historic alleys smoothly.',
      },
      {
        id: 'dining',
        label: 'Macanese Dining & Bakery Hours',
        body: 'Reserve heritage Macanese, Portuguese, and Michelin dining rooms 1–2 weeks ahead for weekends. For iconic pastel de nata at Margaret’s or Lord Stow’s and Rua do Cunha snacks, go early or before late afternoon queues build.',
      },
      {
        id: 'entry',
        label: 'HK–Macau Crossings & Plugs',
        body: 'Travel between Hong Kong and Macau takes about 45–60 minutes via the 24/7 HZMB shuttle bus or TurboJET/Cotai Water Jet ferries—always carry your physical passport. Outlets use UK Type G (220V).',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: 'MOPとHKDの等価利用・無料シャトル・グルメ予約・出入国',
    items: [
      {
        id: 'currency',
        label: 'MOP/HKD 1:1利用・マカオパス',
        body: '通貨はパタカ（MOP）ですが多くの店で香港ドル（HKD）も1:1で支払えます（お釣りはMOPの場合が多く国外では両替しにくいため使い切りがおすすめ）。路線バスやLRTはMacau Passが便利です。',
      },
      {
        id: 'transit',
        label: 'ホテル無料シャトル・LRT',
        body: 'フェリーターミナルや港珠澳大橋口岸、半島・コタイ間は主要リゾートの無料シャトルバスが頻繁に運行しています。世界遺産エリアは徒歩を中心にLRTとシャトルを組み合わせると快適です。',
      },
      {
        id: 'dining',
        label: 'ポルトガル料理予約・名物スイーツ',
        body: '週末のマカオ・ポルトガル料理やミシュラン店は事前予約が安心です。エッグタルトの名店や官也街の食べ歩きは開店直後または午後早めの時間帯が比較的空いています。',
      },
      {
        id: 'entry',
        label: '香港からの移動・電源プラグ',
        body: '香港とは港珠澳大橋シャトルバスや高速船で約1時間で往復でき、パスポート原本が必須です。コンセントは香港と同じ英国Gタイプ（220V）です。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'MOP y HKD 1:1 · Buses Gratis · Reservas · Cruce desde HK',
    items: [
      {
        id: 'currency',
        label: 'MOP / HKD 1:1 y Macau Pass',
        body: 'La moneda local es la pataca (MOP), aunque casi todos los comercios aceptan dólares de Hong Kong (HKD) a cambio 1:1 (el cambio suele darse en MOP). Usa la tarjeta Macau Pass para autobuses urbanos y tren ligero LRT.',
      },
      {
        id: 'transit',
        label: 'Shuttles gratuitos de hoteles',
        body: 'Los grandes complejos turísticos ofrecen lanzaderas gratuitas frecuentes desde terminales de ferri, puente HZMB y entre la península y Cotai. En el centro histórico conviene desplazarse a pie.',
      },
      {
        id: 'dining',
        label: 'Reservas y pastelería local',
        body: 'Reserva con antelación los restaurantes macaenses, portugueses y de alta cocina los fines de semana. Visita las pastelerías de pastel de nata y la calle Rua do Cunha temprano para evitar largas filas.',
      },
      {
        id: 'entry',
        label: 'Conexión con HK y enchufes',
        body: 'El enlace con Hong Kong por el puente HZMB (24 h) o ferri rápido dura unos 50–60 minutos; lleva siempre tu pasaporte físico. Los enchufes son de tipo británico G (220V).',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: '葡币与港币1:1 · 免费发财车 · 餐饮预约 · 口岸与插头',
    items: [
      {
        id: 'currency',
        label: '澳门元/港币等值 · 澳门通',
        body: '澳门流通货币为澳门元（MOP），多数商户及出租车可 1:1 收取港币（HKD），找零常为澳门元，建议离境前花完。乘坐巴士、轻轨（LRT）及便利店消费可办理澳门通（Macau Pass）。',
      },
      {
        id: 'transit',
        label: '免费酒店接驳车 · 轻轨',
        body: '各大综合度假村均提供往返口岸、码头与半岛/路氹的免费接驳巴士（发财车），班次密集。老城区街巷狭窄，建议步行游览并结合轻轨换乘。',
      },
      {
        id: 'dining',
        label: '葡国菜预约 · 蛋挞与官也街',
        body: '周末人气土生葡菜馆及米其林餐厅一位难求，请提前预约。玛嘉烈、安德鲁蛋挞及官也街小吃建议早间或午后错峰购买以减少排队。',
      },
      {
        id: 'entry',
        label: '港澳通行衔接 · 英标插头',
        body: '往返香港可搭乘港珠澳大桥24小时穿梭巴士或高速客轮（约1小时），务必随身携带护照及有效签注证件。电源插座与香港相同，为英标 G 型（220V）。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Патака и HKD 1:1 · Бесплатные шаттлы · Рестораны · Переправа',
    items: [
      {
        id: 'currency',
        label: 'MOP / HKD 1:1 и Macau Pass',
        body: 'Местная валюта — патака (MOP), но почти везде 1:1 принимают гонконгские доллары (HKD), сдачу часто дают в MOP. Для городских автобусов и лёгкого метро LRT удобна карта Macau Pass.',
      },
      {
        id: 'transit',
        label: 'Бесплатные шаттлы курортов',
        body: 'Крупные отели-курорты каждые 10–15 минут запускают бесплатные автобусы от паромных терминалов, моста HZMB и между Котаем и полуостровом. По Старому городу лучше гулять пешком.',
      },
      {
        id: 'dining',
        label: 'Бронь ресторанов и паштел-де-ната',
        body: 'Столики в маканских, португальских и мишленовских ресторанах на выходные бронируйте заранее. За знаменитыми тарталетками в Margaret’s и Lord Stow’s и перекусом на Руа-ду-Кунья приходите пораньше.',
      },
      {
        id: 'entry',
        label: 'Путь из Гонконга и розетки',
        body: 'Автобусы по мосту HZMB (круглосуточно) и скоростные паромы связывают Макао с Гонконгом за 50–60 минут; обязательно берите оригинал загранпаспорта. Розетки — британские Type G (220 В).',
      },
    ],
  },
};

