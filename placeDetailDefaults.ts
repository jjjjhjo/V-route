import type { CountryCode, LocalizedText } from '../types/kroute.ts';

export interface PlaceDetailDefaultsInput {
  countryCode: CountryCode;
  cityCode: string;
  category: LocalizedText;
  highlight: LocalizedText;
}

const STATION_HINTS: Record<string, LocalizedText> = {
  TYO_ASAKUSA: { ko: '도쿄 메트로·도부 아사쿠사역에서 도보 이동. 출구와 도보 시간은 목적지별 길찾기에서 최종 확인하세요.', en: 'Walk from Tokyo Metro or Tobu Asakusa Station; confirm the best exit and walking time for the exact venue.', ja: '東京メトロ・東武浅草駅から徒歩。最適な出口と所要時間は目的地ごとに確認してください。', es: 'Acceso a pie desde Asakusa (Tokyo Metro/Tobu); comprueba la salida y el tiempo exactos.', zh: '可从东京地铁或东武浅草站步行前往；具体出口和步行时间请按目的地确认。', ru: 'Пешком от станций Asakusa (Tokyo Metro/Tobu); уточните выход и время пути для конкретного места.' },
  TYO_SHIBUYA: { ko: '시부야역 하치코 출구·지하 출구가 편리합니다. 출구별 공사·동선은 현장 안내를 확인하세요.', en: 'Shibuya Station is the main access point; use the Hachiko side for the crossing area and check station notices.', ja: '渋谷駅が最寄り。スクランブル交差点方面はハチ公口が便利です。', es: 'La estación de Shibuya es el acceso principal; la salida Hachiko es útil para el cruce.', zh: '最近车站为涩谷站；前往十字路口可走八公口一侧。', ru: 'Ближайшая станция — Shibuya; к перекрёстку удобен выход Hachiko.' },
  TYO_SHINJUKU: { ko: '신주쿠역 서쪽·동쪽 출구 중 목적지 방향을 확인하세요. 역 규모가 커 출구 선택이 중요합니다.', en: 'Use the Shinjuku Station exit on the same side as the destination; the station is large, so check the route carefully.', ja: '新宿駅は広いため、目的地側の東口・西口を事前に確認してください。', es: 'La estación de Shinjuku es extensa; elige la salida este u oeste según el destino.', zh: '新宿站规模较大，请根据目的地确认东口或西口。', ru: 'Станция Shinjuku очень большая; заранее выберите выход со стороны нужного места.' },
  TYO_MINATO: { ko: '긴자·도요스·미나토 일대는 지하철 역이 여러 곳입니다. 장소명으로 경로를 검색해 가장 가까운 출구를 확인하세요.', en: 'Ginza, Toyosu and Minato have multiple nearby stations; search the exact venue to choose the closest exit.', ja: '銀座・豊洲・港区は駅が複数あります。施設名で検索して最寄り出口を確認してください。', es: 'Ginza, Toyosu y Minato tienen varias estaciones; busca el local exacto para elegir la salida más cercana.', zh: '银座、丰洲和港区车站较多，请按具体地点查询最近出口。', ru: 'В районах Гиндза, Тоёсу и Минато несколько станций; найдите точное место, чтобы выбрать ближайший выход.' },
  OSA_NAMBA: { ko: '난바역(미도스지·요쓰바시·센니치마에선)과 오사카난바역이 가깝습니다. 목적지에 맞는 출구를 확인하세요.', en: 'Namba, Osaka-Namba and Nippombashi stations serve this area; check the exit for the exact venue.', ja: 'なんば・大阪難波・日本橋駅が利用可能。目的地に合う出口を確認してください。', es: 'Sirven las estaciones Namba, Osaka-Namba y Nippombashi; comprueba la salida exacta.', zh: '可利用难波、大阪难波或日本桥站；请按具体地点确认出口。', ru: 'Район обслуживают Namba, Osaka-Namba и Nippombashi; уточните выход к нужному месту.' },
  OSA_CASTLE: { ko: 'JR 오사카조코엔역 또는 모리노미야역에서 공원 안으로 도보 이동합니다.', en: 'Walk into the park from JR Osakajokoen or Morinomiya Station.', ja: 'JR大阪城公園駅または森ノ宮駅から公園内を徒歩。', es: 'Accede al parque a pie desde Osakajokoen o Morinomiya.', zh: '从JR大阪城公园站或森之宫站步行进入公园。', ru: 'Вход в парк пешком от станций Osakajokoen или Morinomiya.' },
  OSA_UMEDA: { ko: '오사카·우메다·오사카우메다역 지하 연결 통로를 이용하세요.', en: 'Use the underground links from Osaka, Umeda or Osaka-Umeda stations.', ja: '大阪・梅田・大阪梅田駅の地下通路が便利です。', es: 'Usa los pasajes subterráneos desde Osaka, Umeda u Osaka-Umeda.', zh: '可通过大阪、梅田或大阪梅田站的地下通道前往。', ru: 'Удобны подземные переходы от станций Osaka, Umeda или Osaka-Umeda.' },
  KYO_HIGASHIYAMA: { ko: '기요미즈고조역·기온시조역 또는 교토역에서 버스를 이용합니다. 언덕길 도보를 고려하세요.', en: 'Use Kiyomizu-Gojo or Gion-Shijo Station, or a bus from Kyoto Station; expect uphill walking.', ja: '清水五条・祇園四条駅、または京都駅からバス。坂道の徒歩に備えてください。', es: 'Usa Kiyomizu-Gojo o Gion-Shijo, o el autobús desde Kyoto; hay tramos cuesta arriba.', zh: '可从清水五条、祇园四条站步行，或从京都站乘巴士；部分路段有坡。', ru: 'От станций Kiyomizu-Gojo или Gion-Shijo либо автобусом от Kyoto Station; есть подъёмы.' },
  KYO_ARASHIYAMA: { ko: 'JR 사가아라시야마역 또는 란덴 아라시야마역에서 도보 이동합니다.', en: 'Walk from JR Saga-Arashiyama or Randen Arashiyama Station.', ja: 'JR嵯峨嵐山駅または嵐電嵐山駅から徒歩。', es: 'Acceso a pie desde Saga-Arashiyama o Randen Arashiyama.', zh: '从JR嵯峨岚山站或岚电岚山站步行前往。', ru: 'Пешком от станций Saga-Arashiyama или Randen Arashiyama.' },
  KYO_CENTRAL: { ko: '교토 가와라마치역·시조역·교토시야쿠쇼마에역 등 중심부 역에서 도보 이동합니다.', en: 'Walk from central stations such as Kyoto-Kawaramachi, Shijo or Kyoto Shiyakusho-mae.', ja: '京都河原町・四条・京都市役所前駅など中心部の駅から徒歩。', es: 'Acceso a pie desde Kyoto-Kawaramachi, Shijo o Kyoto Shiyakusho-mae.', zh: '可从京都河原町、四条或京都市役所前等市中心车站步行。', ru: 'Пешком от центральных станций Kyoto-Kawaramachi, Shijo или Kyoto Shiyakusho-mae.' },
  FUK_HAKATA: { ko: 'JR 하카타역과 지하철 하카타역을 기준으로 도보·버스 이동을 확인하세요.', en: 'Use JR Hakata and Hakata Subway Station as the main transfer point for walking or buses.', ja: 'JR博多駅・地下鉄博多駅を起点に徒歩またはバスを確認してください。', es: 'Usa Hakata (JR y metro) como punto principal para caminar o tomar un autobús.', zh: '可从JR博多站或地铁博多站换乘步行、巴士。', ru: 'Используйте JR Hakata и станцию метро Hakata как основной пересадочный узел.' },
  FUK_TENJIN: { ko: '텐진역·니시테쓰 후쿠오카(텐진)역이 중심 교통 거점입니다.', en: 'Tenjin Subway and Nishitetsu Fukuoka (Tenjin) stations are the main access points.', ja: '天神駅・西鉄福岡（天神）駅が主なアクセス拠点です。', es: 'Las estaciones Tenjin y Nishitetsu Fukuoka (Tenjin) son los accesos principales.', zh: '天神站和西铁福冈（天神）站是主要交通枢纽。', ru: 'Основные станции — Tenjin и Nishitetsu Fukuoka (Tenjin).' },
  HOK_SAPPORO: { ko: '삿포로역·오도리역·스스키노역 사이 지하보행공간을 활용하세요.', en: 'Use the underground pedestrian network between Sapporo, Odori and Susukino stations.', ja: '札幌・大通・すすきの駅を結ぶ地下歩行空間が便利です。', es: 'Aprovecha la red peatonal subterránea entre Sapporo, Odori y Susukino.', zh: '可利用札幌、大通和薄野站之间的地下步行通道。', ru: 'Используйте подземную пешеходную сеть между станциями Sapporo, Odori и Susukino.' },
  msk_center: { ko: '오호트니 랴트·테아트랄나야·플로샤디 레볼류치 역이 중심부 접근에 편리합니다.', en: 'Okhotny Ryad, Teatralnaya and Ploshchad Revolyutsii stations serve the historic center.', ja: '中心部へはオホートヌイ・リャト、テアトラリナヤ、革命広場駅が便利です。', es: 'Okhotny Ryad, Teatralnaya y Ploshchad Revolyutsii sirven el centro histórico.', zh: '历史中心可利用猎人商行、剧院站和革命广场站。', ru: 'Центр обслуживают станции Охотный Ряд, Театральная и Площадь Революции.' },
  spb_nevsky: { ko: '네프스키 대로 주변은 넵스키 프로스펙트·고스티니 드보르역이 편리합니다.', en: 'Nevsky Prospekt and Gostiny Dvor stations serve the central avenue.', ja: 'ネフスキー大通り周辺はネフスキー大通り駅・ゴスチヌイ・ドヴォル駅が便利です。', es: 'Nevsky Prospekt y Gostiny Dvor sirven la avenida central.', zh: '涅瓦大街一带可利用涅瓦大街站和客栈站。', ru: 'Проспект обслуживают станции «Невский проспект» и «Гостиный двор».' },
  'irk-baikal': { ko: '이르쿠츠크 시내는 버스·택시, 바이칼 호수 방면은 사전 예약한 셔틀·투어 이동이 일반적입니다.', en: 'Use city buses or taxis in Irkutsk; arrange a shuttle or tour in advance for Lake Baikal.', ja: 'イルクーツク市内はバス・タクシー、バイカル湖方面は事前手配の送迎・ツアーが一般的です。', es: 'En Irkutsk usa autobuses o taxi; reserva con antelación el traslado al lago Baikal.', zh: '伊尔库茨克市区可乘公交或出租车，前往贝加尔湖建议提前预订接驳或行程。', ru: 'В Иркутске используйте автобусы и такси; трансфер к Байкалу лучше бронировать заранее.' },
  vlv_center: { ko: '블라디보스토크역·아르바트 보행자 거리 주변에서 도보 이동합니다. 언덕과 계단에 유의하세요.', en: 'Walk from Vladivostok Station or the central pedestrian Arbat area; expect hills and stairs.', ja: 'ウラジオストク駅・アルバート歩行者通り周辺から徒歩。坂や階段に注意。', es: 'Acceso a pie desde la estación de Vladivostok o el Arbat peatonal; hay cuestas y escaleras.', zh: '可从符拉迪沃斯托克站或市中心阿尔巴特步行街步行前往；注意坡道和台阶。', ru: 'Пешком от вокзала Владивостока или пешеходного Арбата; учитывайте холмы и лестницы.' },
  SG_MARINA_BAY: { ko: 'Bayfront역(DT16/CE1)과 Downtown역(DT17)이 중심 접근역입니다.', en: 'Bayfront (DT16/CE1) and Downtown (DT17) stations serve the Marina Bay core.', ja: 'ベイフロント駅（DT16/CE1）・ダウンタウン駅（DT17）が便利です。', es: 'Las estaciones Bayfront (DT16/CE1) y Downtown (DT17) dan acceso al centro de Marina Bay.', zh: '滨海湾核心区可乘Bayfront站（DT16/CE1）或Downtown站（DT17）。', ru: 'К району Marina Bay удобны станции Bayfront (DT16/CE1) и Downtown (DT17).' },
  SG_CHINATOWN_DIST: { ko: 'Chinatown역(DT19/NE4) 또는 Maxwell역(TE18)을 이용하세요.', en: 'Use Chinatown (DT19/NE4) or Maxwell (TE18) MRT stations.', ja: 'チャイナタウン駅（DT19/NE4）またはマクスウェル駅（TE18）を利用。', es: 'Usa las estaciones Chinatown (DT19/NE4) o Maxwell (TE18).', zh: '可乘坐Chinatown站（DT19/NE4）或Maxwell站（TE18）。', ru: 'Используйте станции Chinatown (DT19/NE4) или Maxwell (TE18).' },
  SG_ORCHARD_RD: { ko: 'Orchard역(NS22/TE14), Somerset역(NS23), Bugis역(EW12/DT14) 등 목적지별 역을 선택하세요.', en: 'Choose Orchard (NS22/TE14), Somerset (NS23) or Bugis (EW12/DT14) according to the venue.', ja: '目的地に応じてOrchard（NS22/TE14）、Somerset（NS23）、Bugis（EW12/DT14）を利用。', es: 'Elige Orchard (NS22/TE14), Somerset (NS23) o Bugis (EW12/DT14) según el lugar.', zh: '按地点选择Orchard（NS22/TE14）、Somerset（NS23）或Bugis（EW12/DT14）。', ru: 'Выбирайте Orchard (NS22/TE14), Somerset (NS23) или Bugis (EW12/DT14) по месту назначения.' },
  SG_SENTOSA_ISLAND: { ko: 'HarbourFront역(NE1/CC29)에서 센토사 익스프레스·케이블카·보행교로 환승합니다.', en: 'Transfer at HarbourFront (NE1/CC29) to the Sentosa Express, cable car or boardwalk.', ja: 'ハーバーフロント駅（NE1/CC29）からセントーサ・エクスプレス、ケーブルカー、歩道橋へ。', es: 'Desde HarbourFront (NE1/CC29), conecta con Sentosa Express, teleférico o pasarela.', zh: '从HarbourFront站（NE1/CC29）换乘圣淘沙捷运、缆车或步行桥。', ru: 'От HarbourFront (NE1/CC29) пересаживайтесь на Sentosa Express, канатную дорогу или пешеходный мост.' },
  SG_KATONG: { ko: 'Marine Parade역(TE26)·Paya Lebar역(EW8/CC9)에서 버스 또는 도보로 연결합니다.', en: 'Connect by bus or foot from Marine Parade (TE26) or Paya Lebar (EW8/CC9).', ja: 'マリンパレード駅（TE26）・パヤレバー駅（EW8/CC9）からバスまたは徒歩。', es: 'Conecta en bus o a pie desde Marine Parade (TE26) o Paya Lebar (EW8/CC9).', zh: '可从Marine Parade站（TE26）或Paya Lebar站（EW8/CC9）转乘公交或步行。', ru: 'Автобусом или пешком от Marine Parade (TE26) или Paya Lebar (EW8/CC9).' },
  SG_CITYHALL: { ko: 'City Hall역(NS25/EW13)에서 도보로 접근합니다. CHIJMES는 Victoria Street 방향 출구와 보행 동선을 확인하세요.', en: 'Walk from City Hall (NS25/EW13); check the exit and pedestrian route toward Victoria Street for CHIJMES.', ja: 'City Hall駅（NS25/EW13）から徒歩。CHIJMESへはVictoria Street側の出口と歩道を確認してください。', es: 'Accede a pie desde City Hall (NS25/EW13); comprueba la salida hacia Victoria Street para CHIJMES.', zh: '从City Hall站（NS25/EW13）步行；前往CHIJMES请确认通往Victoria Street的出口。', ru: 'Пешком от City Hall (NS25/EW13); к CHIJMES выбирайте выход в сторону Victoria Street.' },
  SG_RIVERSIDE: { ko: 'Clarke Quay역(NE5) 또는 Fort Canning역(DT20)을 이용하세요. 리버워크는 강변 보행로로 연결됩니다.', en: 'Use Clarke Quay (NE5) or Fort Canning (DT20); The Riverwalk connects along the riverside pedestrian paths.', ja: 'Clarke Quay駅（NE5）またはFort Canning駅（DT20）を利用。川沿いの歩道でRiverwalkへ。', es: 'Usa Clarke Quay (NE5) o Fort Canning (DT20); The Riverwalk conecta por el paseo junto al río.', zh: '可乘Clarke Quay站（NE5）或Fort Canning站（DT20），沿河滨步道前往。', ru: 'Используйте Clarke Quay (NE5) или Fort Canning (DT20); к Riverwalk ведут набережные дорожки.' },
  SG_BUGIS: { ko: 'Bugis역(EW12/DT14)이 중심 접근역입니다. Beach Road 쪽과 Victoria Street 쪽 출구를 목적지에 맞춰 선택하세요.', en: 'Bugis (EW12/DT14) is the main access station; choose the Beach Road or Victoria Street side according to the venue.', ja: 'Bugis駅（EW12/DT14）が便利です。目的地に応じてBeach Road側またはVictoria Street側の出口を選んでください。', es: 'Bugis (EW12/DT14) es la estación principal; elige la salida de Beach Road o Victoria Street según el destino.', zh: 'Bugis站（EW12/DT14）是主要车站，请按目的地选择Beach Road或Victoria Street方向出口。', ru: 'Основная станция — Bugis (EW12/DT14); выбирайте выход к Beach Road или Victoria Street по месту назначения.' },
  SG_KAMPONG_GLAM: { ko: 'Bugis역(EW12/DT14)에서 North Bridge Road·Arab Street 방향으로 도보 이동합니다.', en: 'Walk from Bugis (EW12/DT14) toward North Bridge Road and Arab Street.', ja: 'Bugis駅（EW12/DT14）からNorth Bridge Road・Arab Street方面へ徒歩。', es: 'Camina desde Bugis (EW12/DT14) hacia North Bridge Road y Arab Street.', zh: '从Bugis站（EW12/DT14）步行前往North Bridge Road和Arab Street方向。', ru: 'Пешком от Bugis (EW12/DT14) в сторону North Bridge Road и Arab Street.' },
  SG_LITTLE_INDIA: { ko: 'Little India역(DT12/NE7) 또는 Farrer Park역(NE8)을 이용하세요.', en: 'Use Little India (DT12/NE7) or Farrer Park (NE8) MRT stations.', ja: 'Little India駅（DT12/NE7）またはFarrer Park駅（NE8）を利用。', es: 'Usa Little India (DT12/NE7) o Farrer Park (NE8).', zh: '可使用Little India站（DT12/NE7）或Farrer Park站（NE8）。', ru: 'Используйте станции Little India (DT12/NE7) или Farrer Park (NE8).' },
  SG_TIONG_BAHRU: { ko: 'Tiong Bahru역(EW17)에서 Seng Poh Road·Eng Hoon Street 방향으로 도보 이동합니다.', en: 'Walk from Tiong Bahru (EW17) toward Seng Poh Road and Eng Hoon Street.', ja: 'Tiong Bahru駅（EW17）からSeng Poh Road・Eng Hoon Street方面へ徒歩。', es: 'Camina desde Tiong Bahru (EW17) hacia Seng Poh Road y Eng Hoon Street.', zh: '从Tiong Bahru站（EW17）步行前往Seng Poh Road和Eng Hoon Street。', ru: 'Пешком от Tiong Bahru (EW17) к Seng Poh Road и Eng Hoon Street.' },
  SG_SOUTHERN_RIDGES: { ko: 'Henderson Waves는 Telok Blangah역(CC28)에서 연결되는 Southern Ridges 산책로에 있습니다. 오르막 보행을 고려하세요.', en: 'Henderson Waves lies on the Southern Ridges trail accessible from Telok Blangah (CC28); expect an uphill walk.', ja: 'Henderson WavesへはTelok Blangah駅（CC28）からSouthern Ridgesの遊歩道へ。上り坂があります。', es: 'Henderson Waves está en el sendero Southern Ridges, accesible desde Telok Blangah (CC28); hay una subida.', zh: 'Henderson Waves位于Southern Ridges步道，可从Telok Blangah站（CC28）前往，需步行上坡。', ru: 'Henderson Waves находится на тропе Southern Ridges; доступ от Telok Blangah (CC28), путь идёт в гору.' },
  SG_NORTH_NATURE: { ko: 'MacRitchie는 Caldecott역(TE9/CC17), Mandai 동물원은 Khatib역(NS14) 연계 셔틀, Pulau Ubin은 Changi Point Ferry Terminal을 이용하세요.', en: 'For MacRitchie use Caldecott (TE9/CC17); for Mandai attractions connect from Khatib (NS14) by shuttle; Pulau Ubin ferries leave from Changi Point Ferry Terminal.', ja: 'MacRitchieへはCaldecott駅（TE9/CC17）、Mandaiの動物施設へはKhatib駅（NS14）からシャトル、Pulau UbinへはChangi Point Ferry Terminalを利用。', es: 'Para MacRitchie usa Caldecott (TE9/CC17); para Mandai conecta desde Khatib (NS14) en lanzadera; Pulau Ubin sale desde Changi Point Ferry Terminal.', zh: '前往MacRitchie可乘Caldecott站（TE9/CC17）；Mandai动物园区可从Khatib站（NS14）换乘接驳车；Pulau Ubin从Changi Point Ferry Terminal乘船。', ru: 'К MacRitchie удобно от Caldecott (TE9/CC17); к зоопаркам Mandai — автобус от Khatib (NS14); паромы на Pulau Ubin отправляются с Changi Point Ferry Terminal.' },
};

export function buildPlaceDetailDefaults(input: PlaceDetailDefaultsInput) {
  const { countryCode, cityCode, category, highlight } = input;
  const isCafe = /cafe|카페|咖啡|カフェ/i.test(`${category.ko} ${category.en}`);
  const isFood = /restaurant|dining|food|맛집|호커|레스토랑|美食/i.test(`${category.ko} ${category.en}`);
  const description: LocalizedText = {
    ko: `${highlight.ko} 방문 전 공식 운영시간과 임시 휴무 공지를 확인하면 좋습니다.`,
    en: `${highlight.en} Check the venue's official opening information before setting out.`,
    ja: `${highlight.ja} 出発前に公式の営業時間や臨時休業情報を確認してください。`,
    es: `${highlight.es} Consulta los horarios oficiales y avisos de cierre antes de ir.`,
    zh: `${highlight.zh} 出发前建议确认官方营业时间及临时休息通知。`,
    ru: `${highlight.ru} Перед посещением проверьте официальные часы работы и объявления о закрытии.`,
  };
  const localTip: LocalizedText = isCafe
    ? {
        ko: '주말 오후에는 좌석 대기가 생길 수 있습니다. 혼잡 시간대를 피하고, 시즌 메뉴와 라스트오더를 방문 당일 확인하세요.',
        en: 'Seats can be limited on weekend afternoons. Avoid peak times and check seasonal menus and last order on the day.',
        ja: '週末午後は席待ちが発生することがあります。混雑時間を避け、季節メニューとラストオーダーを当日確認してください。',
        es: 'Puede haber espera los fines de semana por la tarde. Evita las horas punta y confirma el menú y la última comanda.',
        zh: '周末下午可能需要等位。建议避开高峰，并在当天确认季节菜单和最后点单时间。',
        ru: 'В выходные после обеда возможна очередь. Избегайте пиковых часов и уточняйте сезонное меню и время последнего заказа.',
      }
    : isFood
      ? {
          ko: '점심·저녁 피크에는 웨이팅이 길어질 수 있습니다. 예약 가능 여부와 결제 수단(현금·카드)을 방문 전에 확인하세요.',
          en: 'Lunch and dinner peaks can bring long queues. Check whether reservations are accepted and which payment methods are available.',
          ja: '昼食・夕食のピークは待ち時間が長くなる場合があります。予約可否と支払い方法を事前に確認してください。',
          es: 'En las horas punta de comida y cena puede haber largas colas. Comprueba las reservas y los métodos de pago.',
          zh: '午餐和晚餐高峰可能排队较久。请提前确认是否接受预约及可用支付方式。',
          ru: 'В часы обеда и ужина возможны длинные очереди. Заранее уточните возможность бронирования и способы оплаты.',
        }
      : {
          ko: '개장 직후나 평일 오전은 비교적 여유롭습니다. 입장권이 필요한 시설은 시간 지정·온라인 예매 여부를 미리 확인하세요.',
          en: 'Weekday mornings or opening time are often quieter. Check timed-entry and advance-ticket requirements before visiting.',
          ja: '平日午前や開館直後は比較的空いています。日時指定や事前チケットの要否を確認してください。',
          es: 'Las mañanas entre semana suelen ser más tranquilas. Comprueba si se requiere entrada anticipada o con horario.',
          zh: '工作日早晨或刚开门时通常较清静。请提前确认是否需要预约时段或购买门票。',
          ru: 'Утром в будни и сразу после открытия обычно спокойнее. Проверьте необходимость билета на определённое время.',
        };
  const genericAccess: LocalizedText = {
    ko: '정확한 인접 역·출구와 도보 시간은 아래 외부 지도 링크에서 장소명을 선택해 실시간 경로로 확인하세요.',
    en: 'Use the external map links below to confirm the nearest station, exit and current walking time for this exact venue.',
    ja: '最寄り駅・出口・徒歩時間は、下の外部地図リンクで施設名を指定して最新ルートを確認してください。',
    es: 'Usa los enlaces de mapas para confirmar la estación, salida y tiempo a pie más cercanos para este lugar.',
    zh: '请通过下方地图链接按具体地点确认最近车站、出口和实时步行时间。',
    ru: 'По ссылкам на карты ниже уточните ближайшую станцию, выход и актуальное время пешком до этого места.',
  };
  return {
    description,
    highlights: highlight,
    access: STATION_HINTS[cityCode] || genericAccess,
    localTip,
  };
}
