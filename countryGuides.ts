import type { CountryTravelGuide, LanguageCode, TravelGuideItem } from '../types/kroute.ts';
export type { CountryTravelGuide, TravelGuideItem };

export const KOREA_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: '대중교통 (T-money) · 네이버지도·카카오맵 · 간편결제 · 지역별 맛집',
    items: [
      {
        id: 'transit',
        label: '대중교통 및 지도 앱 활용',
        body: '구글맵보다는 네이버 지도(Naver Map)나 카카오맵(KakaoMap)을 사용하는 것이 도보 길찾기 및 대중교통 경로 안내에 훨씬 정확합니다. 지하철과 버스는 티머니(T-money) 교통카드로 편리하게 이용할 수 있습니다.',
      },
      {
        id: 'payment',
        label: '결제 및 환전',
        body: '대부분의 상점, 식당, 택시에서 신용카드 및 모바일 페이(삼성페이, 애플페이) 결제가 보편화되어 있습니다. 소액 현금(원화)은 전통시장이나 포장마차를 위해 소량만 준비해도 충분합니다.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Public Transit (T-money) · Naver/Kakao Maps · Card Payments · Local Food',
    items: [
      {
        id: 'transit',
        label: 'Public Transit & Mapping Apps',
        body: 'Naver Map and KakaoMap provide far more accurate walking and transit directions in Korea than Google Maps. T-money transit cards can be used seamlessly on subways, buses, and taxis.',
      },
      {
        id: 'payment',
        label: 'Payments & Currency',
        body: 'Credit cards and contactless mobile payments are accepted almost everywhere. Having a small amount of cash in Korean Won is handy mainly for traditional street markets or night food stalls.',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: '公共交通（T-money）・NAVER/カカオマップ・カード決済・グルメ',
    items: [
      {
        id: 'transit',
        label: '交通機関と地図アプリの活用',
        body: '韓国国内ではGoogleマップよりも「NAVERマップ」や「カカオマップ」の方が徒歩や乗り換え案内が正確です。地下鉄やバスはT-moneyカードでスムーズに乗車できます。',
      },
      {
        id: 'payment',
        label: '決済と両替',
        body: 'ほとんどのお店やタクシーでクレジットカードやタッチ決済が利用可能です。現金（ウォン）は伝統市場や屋台用に少し持っておくだけで十分です。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'Transporte (T-money) · Mapas Naver/Kakao · Pagos con tarjeta · Gastronomía',
    items: [
      {
        id: 'transit',
        label: 'Transporte público y mapas',
        body: 'Naver Map y KakaoMap son mucho más precisos que Google Maps para rutas a pie y en transporte público en Corea. La tarjeta T-money es indispensable para metro y autobuses.',
      },
      {
        id: 'payment',
        label: 'Pagos y divisas',
        body: 'Las tarjetas de crédito y pagos móviles se aceptan prácticamente en todas partes. Solo se necesita algo de efectivo en wones para mercados tradicionales o puestos callejeros.',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: '公共交通(T-money) · 韩国地图App · 移动支付 · 美食指南',
    items: [
      {
        id: 'transit',
        label: '交通出行与地图应用',
        body: '在韩国使用“Naver地图”或“Kakao地图”进行步行与公交导航比谷歌地图更加准确。搭乘地铁和公交可使用 T-money 交通卡。',
      },
      {
        id: 'payment',
        label: '支付与货币兑换',
        body: '绝大多数商户、餐厅和出租车均普及信用卡及移动支付。少量韩元现金主要用于传统市场或夜市路边摊。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Транспорт (T-money) · Карты Naver/Kakao · Оплата картами · Еда',
    items: [
      {
        id: 'transit',
        label: 'Транспорт и навигация',
        body: 'Приложения Naver Map и KakaoMap гораздо точнее Google Maps для построения пеших и автобусных маршрутов в Корее. Транспортная карта T-money принимается везде.',
      },
      {
        id: 'payment',
        label: 'Оплата и наличные',
        body: 'Банковские карты и бесконтактная оплата принимаются практически повсеместно. Небольшое количество наличных вон пригодится главным образом на традиционных рынках.',
      },
    ],
  },
};

export const JAPAN_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = KOREA_GUIDE_BY_LANG;
export const RUSSIA_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = KOREA_GUIDE_BY_LANG;
export const SINGAPORE_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = KOREA_GUIDE_BY_LANG;
export const HONG_KONG_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = KOREA_GUIDE_BY_LANG;
export const MACAU_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = KOREA_GUIDE_BY_LANG;
export const TAIWAN_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = KOREA_GUIDE_BY_LANG;
export const THAILAND_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = KOREA_GUIDE_BY_LANG;
export const VIETNAM_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = KOREA_GUIDE_BY_LANG;

export const PHILIPPINES_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: 'Grab·트라이시클 · 페소 소액권 · Smart·Globe 유심 · 아쿠아슈즈 · 건기·우기',
    items: [
      {
        id: 'grab-transit',
        label: 'Grab 및 트라이시클 · 국내선 환승',
        body: '도심 이동은 바가지 요금 없는 Grab 앱 호출이 안전하며, 섬 내 이동은 가격을 사전 흥정한 트라이시클(Tricycle)을 이용하세요. 마닐라 공항 환승은 터미널 간 거리가 멀어 최소 3~4시간 여유가 필요합니다.',
      },
      {
        id: 'php-cash',
        label: '필리핀 페소(PHP) 및 소액권 준비',
        body: '리조트와 대형 몰 외에는 현금 결제가 기본입니다. 20·50·100페소 소액 지폐를 넉넉히 챙겨 트라이시클이나 로컬 팁 지불에 활용하세요. 원화 직접 환전보다 50/100달러 신권 환전이 유리합니다.',
      },
      {
        id: 'sim-esim',
        label: 'Smart · Globe 유심 / eSIM 및 데이터',
        body: '필리핀 대표 통신사인 Smart와 Globe의 eSIM 또는 공항 현지 유심을 준비하세요. 섬 지역이나 해상 호핑 투어 중에는 전파가 약할 수 있으므로 오프라인 지도나 바우처를 미리 저장해 두는 것이 좋습니다.',
      },
      {
        id: 'island-hopping-gear',
        label: '아쿠아슈즈 · 방수백 · 환경세 준비',
        body: '호핑 투어 시 날카로운 산호와 성게로부터 발을 보호하는 아쿠아슈즈 착용이 필수입니다. 방수 드라이백(Dry Bag)과 스마트폰 방수팩을 챙기고, 보라카이·엘니도 등에서 부과되는 현지 환경세(Eco Fee) 현금을 별도로 소지하세요.',
      },
      {
        id: 'climate-season',
        label: '건기(11월~5월) 및 우기 시즌 특징',
        body: '필리핀 여행의 최고 적기는 맑고 쾌적한 11월부터 5월 건기입니다. 6월부터 10월 우기에는 갑작스러운 스콜과 태풍이 올 수 있으므로 해상 보트 및 국내선 항공기 결항 여부를 수시로 확인하세요.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Grab & Tricycles · PHP Small Notes · Smart/Globe SIM · Aqua Shoes · Dry/Wet Seasons',
    items: [
      {
        id: 'grab-transit',
        label: 'Grab & Tricycles · Domestic Flights',
        body: 'Use Grab in Manila and Cebu for fixed-rate transparent rides. On islands like Bohol and Boracay, agree on tricycle fares before boarding. Allow 3–4 hours when transferring terminals at Manila Airport.',
      },
      {
        id: 'php-cash',
        label: 'Philippine Peso (PHP) & Small Notes',
        body: 'Cash remains king outside major malls and hotels. Always keep 20, 50, and 100 peso bills handy for tricycles, island stalls, and tipping. Exchanging crisp 50/100 USD notes offers better rates than card withdrawals.',
      },
      {
        id: 'sim-esim',
        label: 'Smart & Globe SIM / eSIM Connectivity',
        body: 'Smart and Globe are the top telecom providers. Install an eSIM beforehand or buy an airport tourist SIM. Network coverage may drop during island boat tours, so download offline maps and tour vouchers in advance.',
      },
      {
        id: 'island-hopping-gear',
        label: 'Aqua Shoes, Dry Bag & Eco Fees',
        body: 'Water shoes are essential during snorkeling and boat tours to protect against sharp coral and sea urchins. Carry a waterproof dry bag for valuables and keep small cash ready for local tourism/environmental fees.',
      },
      {
        id: 'climate-season',
        label: 'Dry Season (Nov–May) & Weather',
        body: 'The ideal travel window is the dry season from November to May. The rainy season from June to October brings afternoon downpours and occasional tropical storms, so keep an eye on boat trips and flights.',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: 'Grab・トライシクル・ペソ小額紙幣・Smart/Globe SIM・マリンシューズ・乾季と雨季',
    items: [
      {
        id: 'grab-transit',
        label: 'Grab・トライシクル・国内線乗り継ぎ',
        body: 'マニラやセブでは配車アプリGrabの利用が安心。ボホールやボラカイでは乗車前にトライシクルの運賃を確認しましょう。マニラ空港のターミナル間移動は時間がかかるため余裕を持った乗り継ぎを。',
      },
      {
        id: 'php-cash',
        label: 'フィリピンペソ（PHP）と小額紙幣の準備',
        body: '大型モールやホテル以外では現金払いが主流です。トライシクルやチップ用に20・50・100ペソの小額紙幣を多めに持っておきましょう。両替は米ドル高額紙幣（50/100ドル）からの両替がお得です。',
      },
      {
        id: 'sim-esim',
        label: 'Smart・Globe SIM / eSIMの利用',
        body: 'フィリピンの二大通信会社SmartとGlobeのeSIMまたは現地SIMが便利です。離島やボートツアー中は電波が不安定になることがあるため、マップや予約確認書は事前にオフライン保存を。',
      },
      {
        id: 'island-hopping-gear',
        label: 'マリンシューズ・防水バッグ・環境税',
        body: 'シュノーケリングやアイランドホッピングではサンゴやウニ対策にマリンシューズが必須です。貴重品用の防水ドライバッグを用意し、ボラカイやエルニド等の現地環境税用の現金も忘れずに。',
      },
      {
        id: 'climate-season',
        label: '乾季（11月〜5月）と雨季の特徴',
        body: '観光のベストシーズンは波が穏やかで晴天が続く11月〜5月の乾季です。6月〜10月の雨季はスコールや台風の影響でボートツアーや国内線が欠航することがあるため運行情報を随時確認しましょう。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'Grab y triciclos · Pesos en billetes pequeños · SIM Smart/Globe · Escarpines · Clima',
    items: [
      {
        id: 'grab-transit',
        label: 'Grab y triciclos · Vuelos internos',
        body: 'En Manila y Cebú usa Grab para evitar sobreprecios. En islas como Bohol o Borácay, pacta el precio del triciclo antes de subir. Deja al menos 3 o 4 horas para traslados entre terminales en el aeropuerto de Manila.',
      },
      {
        id: 'php-cash',
        label: 'Peso filipino (PHP) y billetes pequeños',
        body: 'El efectivo es indispensable fuera de centros comerciales y resorts. Lleva billetes de 20, 50 y 100 pesos para triciclos, propinas y puestos locales. Cambiar billetes nuevos de 50 o 100 USD suele dar mejor cambio.',
      },
      {
        id: 'sim-esim',
        label: 'SIM / eSIM de Smart y Globe',
        body: 'Smart y Globe son las mejores compañías telefónicas. Consigue una eSIM o SIM física al llegar. La señal puede ser débil en alta mar durante los tours, así que descarga mapas y reservas con antelación.',
      },
      {
        id: 'island-hopping-gear',
        label: 'Calzado acuático, bolsa estanca y tasas',
        body: 'Los escarpines son imprescindibles para no cortarse con corales o erizos en los tours en barco. Lleva una bolsa impermeable para tus pertenencias y efectivo para la tasa ambiental obligatoria de cada isla.',
      },
      {
        id: 'climate-season',
        label: 'Temporada seca (noviembre-mayo) y lluvias',
        body: 'La mejor época para viajar es la temporada seca entre noviembre y mayo. En temporada de lluvias (junio a octubre) puede haber tormentas tropicales, por lo que conviene monitorear ferris y vuelos.',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: 'Grab打车·三轮摩托 · 比索零钱 · Smart/Globe卡 · 水鞋与防水包 · 旱季雨季',
    items: [
      {
        id: 'grab-transit',
        label: 'Grab打车与三轮摩的 · 岛际国内航班',
        body: '马尼拉和宿务推荐使用Grab网约车避免被多收费。在薄荷岛、长滩岛乘坐三轮摩托车（Tricycle）需在上车前确认价格。马尼拉机场跨航站楼转机至少预留3-4小时。',
      },
      {
        id: 'php-cash',
        label: '菲律宾比索（PHP）与零钱准备',
        body: '除大型商场和度假村外，现金为主流支付方式。建议多准备20、50、100比索小面额纸币用于三轮车和小费。使用50/100美元新钞兑换汇率通常最优。',
      },
      {
        id: 'sim-esim',
        label: 'Smart与Globe电话卡 / eSIM网络',
        body: 'Smart和Globe是菲律宾两大主要运营商，推荐提前开通eSIM或在机场购买。出海跳岛游期间海面信号可能较弱，建议提前离线保存地图与行程凭证。',
      },
      {
        id: 'island-hopping-gear',
        label: '溯溪水鞋 · 防水包 · 环保税现金',
        body: '出海浮潜跳岛时必须穿戴防护水鞋以防被珊瑚或海胆划伤。准备好防水包保护手机与贵重物品，并备好长滩岛、爱妮岛等地收取的环境保护费现金。',
      },
      {
        id: 'climate-season',
        label: '旱季（11月-次年5月）与雨季天气特征',
        body: '最佳旅行季节为晴朗风浪小的11月至次年5月旱季。6月至10月雨季多阵雨雷暴，偶有台风经过，建议出行前留意出海船只与国内航班动态。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Grab и трициклы · Песо и мелкие деньги · Связь Smart/Globe · Аквасоки · Сезоны',
    items: [
      {
        id: 'grab-transit',
        label: 'Такси Grab, трициклы и перелеты',
        body: 'В Маниле и Себу пользуйтесь приложением Grab с фиксированной ценой. На островах договаривайтесь о стоимости трицикла до посадки. При пересадке между терминалами аэропорта Манилы закладывайте 3–4 часа.',
      },
      {
        id: 'php-cash',
        label: 'Филиппинское песо (PHP) и мелкие купюры',
        body: 'Наличные обязательны вне отелей и торговых центров. Держите при себе купюры 20, 50 и 100 песо для трициклов и чаевых. Выгоднее всего менять новые 50/100-долларовые купюры США.',
      },
      {
        id: 'sim-esim',
        label: 'Связь через Smart и Globe SIM / eSIM',
        body: 'Smart и Globe — ключевые операторы с лучшим покрытием. Оформите eSIM или туристическую SIM в аэропорту. На морских прогулках связь может пропадать, поэтому сохраняйте карты и ваучеры офлайн.',
      },
      {
        id: 'island-hopping-gear',
        label: 'Аквасоки, гермомешок и эко-сборы',
        body: 'Во время снорклинга и лодочных туров обязательна специальная обувь от острых кораллов и ежей. Возьмите водонепроницаемый гермомешок и наличные для экологических сборов на островах.',
      },
      {
        id: 'climate-season',
        label: 'Сухой сезон (ноябрь–май) и сезон дождей',
        body: 'Лучшее время для отдыха — сухой сезон с ноября по май. В сезон дождей с июня по октябрь возможны тропические ливни и тайфуны, поэтому проверяйте расписание катеров и перелетов.',
      },
    ],
  },
};
