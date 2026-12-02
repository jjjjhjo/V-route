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
