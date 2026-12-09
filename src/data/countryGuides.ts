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

export const AUSTRALIA_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: 'ETA 전자비자 · Opal·myki 교통카드 · 남반구 반대 계절 · 팁·자외선 수칙',
    items: [
      {
        id: 'au-eta-visa',
        label: '호주 ETA(전자여행허가) 사전 발급 필수',
        body: '출국 전 공식 Australian ETA 앱을 통해 비자를 발급받아야 탑승 수속이 가능합니다. 여권 스캔과 본인 인증이 필요하므로 출발 최소 1~2주 전에 미리 신청해 두세요.',
      },
      {
        id: 'au-transit-cards',
        label: '도시별 교통카드 (Opal · myki · 트래블카드)',
        body: '시드니(Opal)와 브리즈번은 해외 결제 가능 컨택리스 신용·체크카드(트래블월렛 등) 태그로 바로 탑승할 수 있습니다. 멜버른은 myki 카드가 필요하며 CBD 무료 트램 존(Free Tram Zone)을 적극 활용해 보세요.',
      },
      {
        id: 'au-seasons-uv',
        label: '남반구 반대 계절 · 일교차 및 강한 자외선',
        body: '12~2월은 한여름, 6~8월은 선선한 겨울입니다. 특히 멜버른은 하루에 사계절이 공존할 정도로 변덕스러워 얇은 겉옷이 필수이며, 야외 활동 시 높은 SPF 선크림과 선글라스를 꼭 챙기세요.',
      },
      {
        id: 'au-tipping-dining',
        label: '팁 문화 & 공휴일 할증(Surcharge)',
        body: '호주는 별도의 의무 팁 문화가 없으며 가격에 세금이 포함되어 있습니다. 다만 주말(일요일)과 공휴일에는 카페·식당에서 10~15% 서차지(Surcharge)가 붙는 곳이 많습니다.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Australian ETA · Opal & myki Transit · Reverse Seasons · Surcharges & UV Care',
    items: [
      {
        id: 'au-eta-visa',
        label: 'Australian ETA Pre-Approval Required',
        body: 'Eligible passport holders must obtain an Electronic Travel Authority via the official Australian ETA app before departure. Apply 1–2 weeks in advance.',
      },
      {
        id: 'au-transit-cards',
        label: 'Opal, myki & Contactless Transit',
        body: 'In Sydney and South East Queensland, tap a contactless Visa/Mastercard directly on Opal and Translink readers. In Melbourne, pick up a myki card and enjoy the CBD Free Tram Zone.',
      },
      {
        id: 'au-seasons-uv',
        label: 'Reverse Seasons & Strong UV',
        body: 'Summer runs Dec–Feb and winter runs Jun–Aug. Carry layers in Melbourne for fast-changing weather and wear high-SPF sunscreen outdoors year-round.',
      },
      {
        id: 'au-tipping-dining',
        label: 'Tipping & Weekend Surcharges',
        body: 'Tipping is not mandatory and taxes are included in menu prices, though Sundays and public holidays commonly carry a 10–15% hospitality surcharge.',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: 'ETA電子ビザ・Opal/myki交通・南半球の季節・休日サーチャージと紫外線対策',
    items: [
      {
        id: 'au-eta-visa',
        label: 'オーストラリアETA（電子渡航許可）の事前取得',
        body: '渡航前に公式「Australian ETA」アプリから事前申請が必須です。パスポート読み取りが必要なため出発1〜2週間前までに手続きしましょう。',
      },
      {
        id: 'au-transit-cards',
        label: '都市別の交通決済（Opal・myki・タッチ決済）',
        body: 'シドニーやブリスベンではタッチ決済対応クレジットカードをそのまま改札にかざせます。メルボルンはmykiカードが必要で、中心部の無料トラムゾーンが便利です。',
      },
      {
        id: 'au-seasons-uv',
        label: '日本と逆の季節・紫外線対策',
        body: '12〜2月が夏、6〜8月が冬にあたります。日差しが強いため高SPFの日焼け止めとサングラス、寒暖差対策の羽織ものを準備しましょう。',
      },
      {
        id: 'au-tipping-dining',
        label: 'チップ不要・週末サーチャージ',
        body: 'チップは原則不要ですが、日曜や祝日はカフェやレストランで10〜15%の追加料金（サーチャージ）がかかることがあります。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'ETA Australia · Opal y myki · Estaciones opuestas · Recargos y sol',
    items: [
      {
        id: 'au-eta-visa',
        label: 'Autorización ETA obligatoria antes del vuelo',
        body: 'Tramita tu visa electrónica en la app oficial Australian ETA al menos 1 o 2 semanas antes de viajar.',
      },
      {
        id: 'au-transit-cards',
        label: 'Transporte Opal, myki y pago contactless',
        body: 'En Sídney y Brisbane puedes pagar con tarjeta contactless. En Melbourne usa la tarjeta myki y aprovecha la Free Tram Zone del centro.',
      },
      {
        id: 'au-seasons-uv',
        label: 'Estaciones invertidas y alta radiación UV',
        body: 'El verano va de diciembre a febrero y el invierno de junio a agosto. Lleva protector solar de factor alto todo el año y chaqueta ligera para cambios bruscos.',
      },
      {
        id: 'au-tipping-dining',
        label: 'Propinas y recargos de festivos',
        body: 'La propina no es obligatoria, aunque los domingos y festivos muchos cafés y restaurantes aplican un recargo del 10 al 15%.',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: 'ETA电子签 · Opal与myki交通卡 · 南半球反季节 · 周末附加费与防晒',
    items: [
      {
        id: 'au-eta-visa',
        label: '出发前办理澳大利亚 ETA 电子签证',
        body: '需提前通过官方 Australian ETA 应用或移民局渠道办理签证，建议至少提前1-2周申请。',
      },
      {
        id: 'au-transit-cards',
        label: '交通卡（Opal · myki）与刷卡乘车',
        body: '悉尼和布里斯班可直接刷带芯片的感应信用卡乘车；墨尔本需购买 myki 卡，市中心设有免费有轨电车区（Free Tram Zone）。',
      },
      {
        id: 'au-seasons-uv',
        label: '反季节气候 · 高倍防晒不可少',
        body: '12-2月为夏季，6-8月为冬季。墨尔本昼夜及晴雨温差大需备防风外套，全境紫外线强烈建议常备高倍防晒与墨镜。',
      },
      {
        id: 'au-tipping-dining',
        label: '无需强制小费 · 周日及节假日附加费',
        body: '澳洲标价含税且不强制给小费，但周日及法定节假日餐饮常收取10%-15%附加费（Surcharge）。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Виза ETA · Карты Opal и myki · Обратные сезоны · Защита от солнца и наценки',
    items: [
      {
        id: 'au-eta-visa',
        label: 'Предварительная виза ETA',
        body: 'Оформите электронное разрешение на въезд заранее через официальное приложение или портал за 1–2 недели до вылета.',
      },
      {
        id: 'au-transit-cards',
        label: 'Транспорт: Opal, myki и бесконтактная оплата',
        body: 'В Сиднее и Брисбене работают бесконтактные банковские карты. В Мельбурне нужна карта myki, а в центре действует бесплатная трамвайная зона.',
      },
      {
        id: 'au-seasons-uv',
        label: 'Южное полушарие и высокий уровень УФ',
        body: 'Лето длится с декабря по февраль, зима — с июня по август. Берите высокий SPF и лёгкую куртку из-за переменчивой погоды.',
      },
      {
        id: 'au-tipping-dining',
        label: 'Чаевые и доплаты по выходным',
        body: 'Чаевые необязательны, но в кафе и ресторанах по воскресеньям и праздникам часто добавляют 10–15% надбавки.',
      },
    ],
  },
};

export const FRANCE_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: 'Navigo 교통권 · 뮤지엄패스 사전예약 · 소매치기 유의 · 프랑스 식사 에티켓',
    items: [
      {
        id: 'fr-navigo-transit',
        label: '파리 교통권 (Navigo Easy · 모바일 패스)',
        body: '종이 티켓 대신 Navigo Easy 실물 카드나 Île-de-France Mobilités / Bonjour RATP 앱을 이용하면 지하철과 버스를 편리하게 탈 수 있습니다. 공항·베르사유(RER)는 구간 확인 후 탑승하세요.',
      },
      {
        id: 'fr-museum-booking',
        label: '뮤지엄패스 & 루브르·오르세·에펠탑 사전 예약',
        body: '파리 뮤지엄패스를 소지하더라도 루브르·오르세·베르사유 등 주요 명소는 반드시 공식 홈페이지에서 입장 시간(Time-slot)을 미리 예약해야 입장할 수 있습니다.',
      },
      {
        id: 'fr-pickpocket-safety',
        label: '주요 역·지하철 소매치기 각별 주의',
        body: '파리 지하철 1호선, 샹젤리제, 에펠탑, 몽마르트르 일대에서 가방 지퍼를 항상 몸 앞쪽으로 메고, 서명 요구나 팔찌 강매 접근에는 단호히 거절하세요.',
      },
      {
        id: 'fr-dining-etiquette',
        label: '식사 매너 ("Bonjour" · 무료 수돗물 Carafe d’eau)',
        body: '매장 입장 시 먼저 "봉주르(Bonjour)"라고 인사하는 것이 기본 에티켓입니다. 식당에서 카라프 도(Carafe d’eau)를 요청하면 무료 식수가 제공되며, 계산서에 봉사료(Service compris)가 포함되어 있습니다.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Navigo Transit · Museum Pass Booking · Pickpocket Care · French Dining Etiquette',
    items: [
      {
        id: 'fr-navigo-transit',
        label: 'Navigo Easy & Mobile Metro Tickets',
        body: 'Use a Navigo Easy card or the Bonjour RATP / Île-de-France Mobilités app instead of paper tickets. Check zone fares for CDG/Orly airport and Versailles RER trains.',
      },
      {
        id: 'fr-museum-booking',
        label: 'Museum Pass & Timed Entry Reservations',
        body: 'Even with a Paris Museum Pass, book free timed-entry slots weeks ahead for the Louvre, Musée d’Orsay, Sainte-Chapelle, and Versailles.',
      },
      {
        id: 'fr-pickpocket-safety',
        label: 'Pickpocket Vigilance at Landmarks',
        body: 'Keep bags zipped in front on Metro Line 1, around the Eiffel Tower, and at Gare du Nord; ignore petition clipboards and bracelet touts.',
      },
      {
        id: 'fr-dining-etiquette',
        label: 'Bonjour & Carafe d’eau Dining Culture',
        body: 'Always greet staff with “Bonjour”. Ask for a “carafe d’eau” for complimentary tap water; service charge is already included in menu prices.',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: 'Navigo交通・ミュージアムパス予約・スリ対策・フランスの食事マナー',
    items: [
      {
        id: 'fr-navigo-transit',
        label: 'Navigo Easyとメトロ・RER利用',
        body: '紙切符は廃止が進んでいるため、Navigo Easyカードや公式アプリでの乗車が便利です。空港やヴェルサイユ行きRERは乗車区間を確認してください。',
      },
      {
        id: 'fr-museum-booking',
        label: 'ミュージアムパスと日時指定予約',
        body: 'パスを持っていてもルーヴル・オルセー・ヴェルサイユ宮殿などは公式サイトでの事前日時指定予約が必須です。',
      },
      {
        id: 'fr-pickpocket-safety',
        label: '観光地・地下鉄でのスリ警戒',
        body: 'メトロ車内やエッフェル塔・モンマルトル周辺ではバッグを前に抱え、署名やミサンガの声かけには応じないようにしましょう。',
      },
      {
        id: 'fr-dining-etiquette',
        label: '挨拶（Bonjour）と無料の水（Carafe d’eau）',
        body: '入店時はまず「Bonjour」と挨拶しましょう。レストランでは「Carafe d’eau（カラフ・ドー）」で無料の水が頼めます。会計はサービス料込みです。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'Navigo · Reserva de Museos · Precaución carteristas · Etiqueta en restaurantes',
    items: [
      {
        id: 'fr-navigo-transit',
        label: 'Tarjeta Navigo Easy y apps de metro',
        body: 'Usa Navigo Easy o la app Île-de-France Mobilités para moverte en metro y autobús, y verifica la tarifa RER hacia aeropuertos y Versalles.',
      },
      {
        id: 'fr-museum-booking',
        label: 'Museum Pass con reserva de horario',
        body: 'Aunque compres el Paris Museum Pass, reserva con antelación la franja horaria en el Louvre, Orsay, Sainte-Chapelle y Versalles.',
      },
      {
        id: 'fr-pickpocket-safety',
        label: 'Cuidado con carteristas en zonas turísticas',
        body: 'Lleva el bolso cerrado delante en el metro y alrededores de la Torre Eiffel o Montmartre, y evita firmas callejeras.',
      },
      {
        id: 'fr-dining-etiquette',
        label: 'Saludo "Bonjour" y "Carafe d’eau"',
        body: 'Saluda siempre con "Bonjour" al entrar. Puedes pedir una "carafe d’eau" (agua del grifo gratis); el servicio está incluido en la cuenta.',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: 'Navigo交通卡 · 博物馆通票预约 · 防扒提醒 · 法国餐饮礼仪',
    items: [
      {
        id: 'fr-navigo-transit',
        label: 'Navigo Easy 与手机乘车码',
        body: '推荐购买 Navigo Easy 实体卡或使用 Île-de-France Mobilités 应用乘地铁公交；前往机场和凡尔赛宫的 RER 列车需核对适用票价。',
      },
      {
        id: 'fr-museum-booking',
        label: '博物馆通票仍需提前预约时段',
        body: '即便持有巴黎博物馆通票，卢浮宫、奥赛、圣礼拜堂与凡尔赛宫等热门景点也务必提前在官网预约入场时间。',
      },
      {
        id: 'fr-pickpocket-safety',
        label: '地铁与景点严防扒手',
        body: '乘坐地铁或游览埃菲尔铁塔、蒙马特高地时请将背包背于身前，切勿理会街头签名筹款或强行套手链人员。',
      },
      {
        id: 'fr-dining-etiquette',
        label: '基本问候与免费饮用水（Carafe d’eau）',
        body: '进店先说一句“Bonjour”非常加分；就餐时可向服务员要“Carafe d’eau”获取免费直饮水，账单已含服务费。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Карта Navigo · Бронь музеев · Осторожность в метро · Ресторанный этикет',
    items: [
      {
        id: 'fr-navigo-transit',
        label: 'Проездной Navigo Easy и мобильные билеты',
        body: 'Пользуйтесь картой Navigo Easy или приложением Bonjour RATP; для поездок на RER в аэропорты и Версаль проверяйте тарифную зону.',
      },
      {
        id: 'fr-museum-booking',
        label: 'Бронирование слотов по Museum Pass',
        body: 'Даже с Paris Museum Pass необходимо заранее забронировать время входа в Лувр, Орсе, Сент-Шапель и Версаль.',
      },
      {
        id: 'fr-pickpocket-safety',
        label: 'Защита от карманников',
        body: 'Держите сумку спереди в метро и у Эйфелевой башни, игнорируйте просьбы подписать петиции и навязчивых продавцов браслетов.',
      },
      {
        id: 'fr-dining-etiquette',
        label: 'Приветствие «Bonjour» и бесплатная вода',
        body: 'Всегда здоровайтесь фразой «Bonjour» при входе. В ресторане можно попросить «carafe d’eau» — графин бесплатной воды; сервис включён в счёт.',
      },
    ],
  },
};

export const ITALY_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: '트레니탈리아·이탈로 고속열차 · 도시세 & 코페르토 · 소매치기 · 성당 복장 규정',
    items: [
      {
        id: 'it-rail-validation',
        label: '고속열차 (트레니탈리아·이탈로) & 펀칭(개찰) 주의',
        body: '로마·피렌체·밀라노·베네치아 간 고속철(Frecciarossa, Italo)은 사전 예매할수록 저렴합니다. 종이 일반열차(Regionale) 티켓 탑승 시에는 반드시 플랫폼 노란색/초록색 기계에 날짜를 펀칭(시간 검증)해야 벌금을 피할 수 있습니다.',
      },
      {
        id: 'it-citytax-coperto',
        label: '숙소 도시세(Tassa di soggiorno) & 식당 자릿세(Coperto)',
        body: '이탈리아 주요 도시 호텔 체크인 또는 아웃 시 1인 1박당 도시세를 별도(종종 현금 선호)로 납부합니다. 식당 계산서에는 인당 2~4유로 수준의 코페르토(Coperto, 식전 빵·자릿세)가 포함되며 추가 팁은 선택 사항입니다.',
      },
      {
        id: 'it-pickpocket-zoning',
        label: '기차역·광장 소매치기 & 무허가 택시 주의',
        body: '로마 테르미니역, 밀라노 중앙역, 주요 관광지 광장에서는 짐과 휴대폰 소매치기에 유의하고, 공항·기차역에서는 반드시 공식 흰색 미터기 택시나 정식 승차장만 이용하세요.',
      },
      {
        id: 'it-church-dresscode',
        label: '바티칸·대성당 입장 복장 & 무료 음수대(Nasone)',
        body: '성 베드로 대성당과 두오모 등 성당 내부 입장 시 어깨와 무릎이 드러나지 않는 복장이 필수입니다(얇은 스카프 지참 권장). 로마 시내 거리 곳곳의 나소네(Nasone) 음수대에서는 식수를 무료로 채울 수 있습니다.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Frecciarossa & Italo Rail · City Tax & Coperto · Pickpocket Care · Cathedral Dress Code',
    items: [
      {
        id: 'it-rail-validation',
        label: 'High-Speed Rail & Regional Ticket Validation',
        body: 'Book Frecciarossa or Italo high-speed trains early for big savings. For paper regional train tickets, always validate them in platform stamping machines before boarding.',
      },
      {
        id: 'it-citytax-coperto',
        label: 'City Tax & Restaurant Coperto',
        body: 'Hotels charge a municipal nightly city tax at check-in/out. Restaurants typically add a small €2–4 per-person coperto (table/bread cover), so extra tipping is optional.',
      },
      {
        id: 'it-pickpocket-zoning',
        label: 'Station Safety & Licensed Taxis',
        body: 'Watch your belongings closely at Roma Termini, Milano Centrale, and crowded squares. Use only official white metered taxis from marked stands.',
      },
      {
        id: 'it-church-dresscode',
        label: 'Cathedral Dress Code & Street Fountains',
        body: 'Cover shoulders and knees when entering St. Peter’s Basilica, Florence Duomo, and churches. Refill water bottles safely at Rome’s public Nasone fountains.',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: '高速鉄道と打刻ルール・滞在税とコペルト・スリ対策・教会服装規定',
    items: [
      {
        id: 'it-rail-validation',
        label: '高速鉄道（フレッチャロッサ/イタロ）と打刻義務',
        body: '主要都市間の高速鉄道は早期予約がお得です。在来線の紙切符は乗車前に必ずホームの打刻機で日時を刻印してください。',
      },
      {
        id: 'it-citytax-coperto',
        label: '宿泊都市税とレストランのコペルト（席料）',
        body: 'チェックイン時に1泊ごとの都市税（現金指定の場合あり）が必要です。飲食店では席料「Coperto（2〜4ユーロ前後）」が加算されるためチップは任意です。',
      },
      {
        id: 'it-pickpocket-zoning',
        label: '主要駅でのスリ対策と正規タクシー利用',
        body: 'ローマ・テルミニ駅やミラノ中央駅、観光名所では荷物から目を離さず、タクシーは必ず公式の白い車体を利用しましょう。',
      },
      {
        id: 'it-church-dresscode',
        label: '大聖堂の服装規定と公共水飲み場',
        body: 'バチカンや各都市のドゥオーモでは肩と膝を覆う服装が必須です。ローマ市内の水飲み場（Nasone）では清潔な水を無料で汲めます。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'Trenitalia e Italo · Tasa turística y Coperto · Carteristas · Código en iglesias',
    items: [
      {
        id: 'it-rail-validation',
        label: 'Alta velocidad y validación de billetes regionales',
        body: 'Reserva Frecciarossa o Italo con antelación. Si usas billetes regionales en papel, valídalos en las máquinas del andén antes de subir.',
      },
      {
        id: 'it-citytax-coperto',
        label: 'Tasa municipal y Coperto en restaurantes',
        body: 'Los alojamientos cobran una tasa turística por noche. En restaurantes verás el "coperto" (2–4 € por cubierto); no hace falta dejar propina obligatoria.',
      },
      {
        id: 'it-pickpocket-zoning',
        label: 'Atención en estaciones y taxis oficiales',
        body: 'Cuida mochila y móvil en Roma Termini, Milano Centrale y plazas concurridas, y utiliza solo taxis blancos oficiales en paradas señalizadas.',
      },
      {
        id: 'it-church-dresscode',
        label: 'Vestimenta en catedrales y fuentes Nasone',
        body: 'Cubre hombros y rodillas en el Vaticano y catedrales. En Roma puedes rellenar agua potable gratis en las fuentes callejeras Nasone.',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: '意铁与Italo高铁 · 城市税与餐位费 · 车站防盗 · 教堂着装规定',
    items: [
      {
        id: 'it-rail-validation',
        label: '高铁早鸟票与普通列车打票规则',
        body: '罗马、佛罗伦萨、米兰与威尼斯间乘坐 Frecciarossa 或 Italo 建议提前预订早鸟票；纸质普通区域列车（Regionale）票上车前务必在站台打票机打票。',
      },
      {
        id: 'it-citytax-coperto',
        label: '酒店城市税与餐厅餐位费（Coperto）',
        body: '入住酒店需按人按晚支付城市税（部分仅收现金）。餐厅账单通常会包含人均2-4欧元的餐位费（Coperto），一般无需另付高额小费。',
      },
      {
        id: 'it-pickpocket-zoning',
        label: '火车站防扒与正规白色出租车',
        body: '在罗马特米尼站、米兰中央站及热门广场务必看管好随身财物，打车请认准指定候车点的官方白色计价出租车。',
      },
      {
        id: 'it-church-dresscode',
        label: '梵蒂冈与大教堂着装 · 罗马免费饮水点',
        body: '进入圣彼得大教堂及各地主座教堂须遮盖双肩与膝盖；罗马街头的 Nasone 公共饮水喷泉可直接免费接直饮水。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Поезда Frecciarossa и Italo · Городской налог и coperto · Безопасность · Дресс-код',
    items: [
      {
        id: 'it-rail-validation',
        label: 'Скоростные поезда и валидация билетов',
        body: 'Покупайте билеты на Frecciarossa и Italo заранее. Бумажные билеты на региональные поезда обязательно компостируйте на платформе перед посадкой.',
      },
      {
        id: 'it-citytax-coperto',
        label: 'Туристический налог и сбор coperto',
        body: 'Отели взимают городской налог за каждую ночь. В ресторанах включают небольшой сбор coperto (2–4 € с гостя), чаевые остаются на ваше усмотрение.',
      },
      {
        id: 'it-pickpocket-zoning',
        label: 'Бдительность на вокзалах и официальное такси',
        body: 'Следите за вещами на вокзалах Рома Термини, Милано Чентрале и на площадях; садитесь только в официальное белое такси.',
      },
      {
        id: 'it-church-dresscode',
        label: 'Дресс-код в соборах и фонтанчики Nasone',
        body: 'Для входа в соборы Ватикана и Дуомо плечи и колени должны быть закрыты. В Риме бесплатную питьевую воду можно набирать из фонтанчиков Nasone.',
      },
    ],
  },
};

