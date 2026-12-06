import type { CountryCode, LocalizedText } from '../types/kroute.ts';

export interface SearchIndexProvince {
  id: string;
  countryCode: CountryCode;
  name: LocalizedText;
  hubNames: LocalizedText[];
}

export interface SearchIndexPlace {
  id: string;
  countryCode: CountryCode;
  provinceCode: string;
  cityKo: string;
  cityEn: string;
  isCafe: boolean;
  name: LocalizedText;
}

export const PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] = [
  {
    "id": "SEOUL",
    "countryCode": "KR",
    "name": {
      "ko": "서울특별시",
      "en": "Seoul",
      "ja": "ソウル特別市",
      "es": "Seúl",
      "zh": "首尔特别市",
      "ru": "Сеул"
    },
    "hubNames": [
      {
        "ko": "종로 · 북촌 · 광화문",
        "en": "Jongno · Bukchon · Gwanghwamun",
        "ja": "鐘路・北村・光化門",
        "es": "Jongno · Bukchon · Gwanghwamun",
        "zh": "钟路 · 北村 · 光化门",
        "ru": "Чонно · Букчхон · Кванхвамун"
      },
      {
        "ko": "명동 · 남산 · 을지로",
        "en": "Myeongdong · Namsan · Euljiro",
        "ja": "明洞・南山・乙支路",
        "es": "Myeongdong · Namsan · Euljiro",
        "zh": "明洞 · 南山 · 乙支路",
        "ru": "Мёндон · Намсан · Ыльджиро"
      },
      {
        "ko": "이태원 · 해방촌 · 한남",
        "en": "Itaewon · Haebangchon · Hannam",
        "ja": "梨泰院・解放村・漢南",
        "es": "Itaewon · Haebangchon · Hannam",
        "zh": "梨泰院 · 解放村 · 汉南",
        "ru": "Итхэвон · Хэбанчхон · Ханнам"
      },
      {
        "ko": "성수 · 잠실 · 강남",
        "en": "Seongsu · Jamsil · Gangnam",
        "ja": "聖水・蚕室・江南",
        "es": "Seongsu · Jamsil · Gangnam",
        "zh": "圣水 · 蚕室 · 江南",
        "ru": "Сонсу · Чамсиль · Каннам"
      },
      {
        "ko": "여의도 · 홍대 · 연남 · 반포",
        "en": "Yeouido · Hongdae · Yeonnam · Banpo",
        "ja": "汝矣島・弘大・延南・盤浦",
        "es": "Yeouido · Hongdae · Yeonnam · Banpo",
        "zh": "汝矣岛 · 弘大 · 延南 · 盘浦",
        "ru": "Ёыйдо · Хондэ · Ённам · Панпхо"
      }
    ]
  },
  {
    "id": "INCHEON",
    "countryCode": "KR",
    "name": {
      "ko": "인천광역시",
      "en": "Incheon",
      "ja": "仁川広域市",
      "es": "Incheon",
      "zh": "仁川广域市",
      "ru": "Инчхон"
    },
    "hubNames": [
      {
        "ko": "영종도",
        "en": "Yeongjongdo",
        "ja": "永宗島",
        "es": "Yeongjongdo",
        "zh": "永宗岛",
        "ru": "Ёнджондо"
      },
      {
        "ko": "송도 · 중구 · 소래포구",
        "en": "Songdo · Jung-gu · Soraepogu",
        "ja": "松島・中区・蘇莱浦口",
        "es": "Songdo · Jung-gu · Soraepogu",
        "zh": "松岛 · 中区 · 苏莱浦口",
        "ru": "Сондо · Чунгу · Сорэпхогу"
      },
      {
        "ko": "강화도",
        "en": "Ganghwado",
        "ja": "江華島",
        "es": "Ganghwado",
        "zh": "江华岛",
        "ru": "Канхвадо"
      }
    ]
  },
  {
    "id": "GYEONGGI",
    "countryCode": "KR",
    "name": {
      "ko": "경기도",
      "en": "Gyeonggi-do",
      "ja": "京畿道",
      "es": "Gyeonggi-do",
      "zh": "京畿道",
      "ru": "Кёнгидо"
    },
    "hubNames": [
      {
        "ko": "수원 · 용인 · 화성",
        "en": "Suwon · Yongin · Hwaseong",
        "ja": "水原・龍仁・華城",
        "es": "Suwon · Yongin · Hwaseong",
        "zh": "水原 · 龙仁 · 华城",
        "ru": "Сувон · Йонъин · Хвасон"
      },
      {
        "ko": "시흥 · 제부도 · 광명",
        "en": "Siheung · Jebudo · Gwangmyeong",
        "ja": "始興・済扶島・光明",
        "es": "Siheung · Jebudo · Gwangmyeong",
        "zh": "始兴 · 济扶岛 · 光明",
        "ru": "Сихын · Чебудо · Кванмён"
      },
      {
        "ko": "파주 · 포천",
        "en": "Paju · Pocheon",
        "ja": "坡州・抱川",
        "es": "Paju · Pocheon",
        "zh": "坡州 · 抱川",
        "ru": "Пхаджу · Пхочхон"
      },
      {
        "ko": "가평 · 양평",
        "en": "Gapyeong · Yangpyeong",
        "ja": "加平・楊平",
        "es": "Gapyeong · Yangpyeong",
        "zh": "加平 · 杨平",
        "ru": "Капхён · Янпхён"
      }
    ]
  },
  {
    "id": "GANGWON",
    "countryCode": "KR",
    "name": {
      "ko": "강원특별자치도",
      "en": "Gangwon-do",
      "ja": "江原特別自治道",
      "es": "Gangwon-do",
      "zh": "江原特别自治道",
      "ru": "Канвондо"
    },
    "hubNames": [
      {
        "ko": "강릉 · 동해 · 삼척",
        "en": "Gangneung · Donghae · Samcheok",
        "ja": "江陵・東海・三陟",
        "es": "Gangneung · Donghae · Samcheok",
        "zh": "江陵 · 东海 · 三陟",
        "ru": "Каннын · Тонхэ · Самчхок"
      },
      {
        "ko": "속초 · 양양",
        "en": "Sokcho · Yangyang",
        "ja": "束草・襄陽",
        "es": "Sokcho · Yangyang",
        "zh": "束草 · 襄阳",
        "ru": "Сокчхо · Янъян"
      },
      {
        "ko": "춘천 · 홍천 · 인제 · 철원",
        "en": "Chuncheon · Hongcheon · Inje · Cheorwon",
        "ja": "春川・洪川・麟蹄・鉄原",
        "es": "Chuncheon · Hongcheon · Inje · Cheorwon",
        "zh": "春川 · 洪川 · 麟蹄 · 铁原",
        "ru": "Чхунчхон · Хончхон · Индже · Чхорвон"
      },
      {
        "ko": "평창 · 원주",
        "en": "Pyeongchang · Wonju",
        "ja": "平昌・原州",
        "es": "Pyeongchang · Wonju",
        "zh": "平昌 · 原州",
        "ru": "Пхёнчхан · Вонджу"
      }
    ]
  },
  {
    "id": "CHUNGNAM",
    "countryCode": "KR",
    "name": {
      "ko": "충청남도",
      "en": "Chungcheongnam-do",
      "ja": "忠清南道",
      "es": "Chungcheongnam-do",
      "zh": "忠清南道",
      "ru": "Чхунчхон-Намдо"
    },
    "hubNames": [
      {
        "ko": "논산",
        "en": "Nonsan",
        "ja": "論山",
        "es": "Nonsan",
        "zh": "论山",
        "ru": "Нонсан"
      },
      {
        "ko": "당진",
        "en": "Dangjin",
        "ja": "唐津",
        "es": "Dangjin",
        "zh": "唐津",
        "ru": "Танджин"
      },
      {
        "ko": "서산",
        "en": "Seosan",
        "ja": "瑞山",
        "es": "Seosan",
        "zh": "瑞山",
        "ru": "Сосан"
      },
      {
        "ko": "태안",
        "en": "Taean",
        "ja": "泰安",
        "es": "Taean",
        "zh": "泰安",
        "ru": "Тхэан"
      },
      {
        "ko": "보령",
        "en": "Boryeong",
        "ja": "保寧",
        "es": "Boryeong",
        "zh": "保宁",
        "ru": "Порён"
      },
      {
        "ko": "공주",
        "en": "Gongju",
        "ja": "公州",
        "es": "Gongju",
        "zh": "公州",
        "ru": "Конджу"
      },
      {
        "ko": "부여",
        "en": "Buyeo",
        "ja": "扶余",
        "es": "Buyeo",
        "zh": "扶余",
        "ru": "Пуё"
      },
      {
        "ko": "예산",
        "en": "Yesan",
        "ja": "礼山",
        "es": "Yesan",
        "zh": "礼山",
        "ru": "Есан"
      },
      {
        "ko": "아산 · 천안",
        "en": "Asan · Cheonan",
        "ja": "牙山・天安",
        "es": "Asan · Cheonan",
        "zh": "牙山 · 天安",
        "ru": "Асан · Чхонан"
      }
    ]
  },
  {
    "id": "CHUNGBUK",
    "countryCode": "KR",
    "name": {
      "ko": "충청북도",
      "en": "Chungcheongbuk-do",
      "ja": "忠清北道",
      "es": "Chungcheongbuk-do",
      "zh": "忠清北道",
      "ru": "Чхунчхон-Пукто"
    },
    "hubNames": [
      {
        "ko": "단양",
        "en": "Danyang",
        "ja": "丹陽",
        "es": "Danyang",
        "zh": "丹阳",
        "ru": "Танян"
      },
      {
        "ko": "제천 · 충주",
        "en": "Jecheon · Chungju",
        "ja": "堤川・忠州",
        "es": "Jecheon · Chungju",
        "zh": "堤川 · 忠州",
        "ru": "Чечхон · Чхунджу"
      },
      {
        "ko": "청주",
        "en": "Cheongju",
        "ja": "清州",
        "es": "Cheongju",
        "zh": "清州",
        "ru": "Чхонджу"
      }
    ]
  },
  {
    "id": "DAEJEON",
    "countryCode": "KR",
    "name": {
      "ko": "대전광역시",
      "en": "Daejeon",
      "ja": "大田広域市",
      "es": "Daejeon",
      "zh": "大田广域市",
      "ru": "Тэджон"
    },
    "hubNames": [
      {
        "ko": "중구 · 서구 · 유성",
        "en": "Jung-gu · Seo-gu · Yuseong",
        "ja": "中区・西区・儒城",
        "es": "Jung-gu · Seo-gu · Yuseong",
        "zh": "中区 · 西区 · 儒城",
        "ru": "Чунгу · Согу · Юсон"
      }
    ]
  },
  {
    "id": "SEJONG",
    "countryCode": "KR",
    "name": {
      "ko": "세종특별자치시",
      "en": "Sejong",
      "ja": "世宗特別自治市",
      "es": "Sejong",
      "zh": "世宗特别自治市",
      "ru": "Седжон"
    },
    "hubNames": [
      {
        "ko": "세종호수 · 금강 · 전동",
        "en": "Sejong Lake · Geumgang",
        "ja": "世宗湖・錦江",
        "es": "Lago Sejong · Geumgang",
        "zh": "世宗湖 · 锦江",
        "ru": "Озеро Седжон · Кымган"
      }
    ]
  },
  {
    "id": "BUSAN",
    "countryCode": "KR",
    "name": {
      "ko": "부산광역시",
      "en": "Busan",
      "ja": "釜山広域市",
      "es": "Busan",
      "zh": "釜山广域市",
      "ru": "Пусан"
    },
    "hubNames": [
      {
        "ko": "해운대 · 광안리 · 기장",
        "en": "Haeundae · Gwangalli · Gijang",
        "ja": "海雲台・広安里・機張",
        "es": "Haeundae · Gwangalli · Gijang",
        "zh": "海云台 · 广安里 · 机张",
        "ru": "Хэундэ · Кваналли · Киджан"
      },
      {
        "ko": "남포 · 영도 · 감천 · 송도",
        "en": "Nampo · Yeongdo · Gamcheon · Songdo",
        "ja": "南浦・影島・甘川・松島",
        "es": "Nampo · Yeongdo · Gamcheon · Songdo",
        "zh": "南浦 · 影岛 · 甘川 · 松岛",
        "ru": "Нампхо · Ёндо · Камчхон · Сондо"
      }
    ]
  },
  {
    "id": "DAEGU",
    "countryCode": "KR",
    "name": {
      "ko": "대구광역시",
      "en": "Daegu",
      "ja": "大邱広域市",
      "es": "Daegu",
      "zh": "大邱广域市",
      "ru": "Тэгу"
    },
    "hubNames": [
      {
        "ko": "중구 · 수성 · 남구 · 군위",
        "en": "Jung-gu · Suseong · Nam-gu · Gunwi",
        "ja": "中区・寿城・南区・軍威",
        "es": "Jung-gu · Suseong · Nam-gu · Gunwi",
        "zh": "中区 · 寿城 · 南区 · 军威",
        "ru": "Чунгу · Сусон · Намгу · Кунви"
      }
    ]
  },
  {
    "id": "ULSAN",
    "countryCode": "KR",
    "name": {
      "ko": "울산광역시",
      "en": "Ulsan",
      "ja": "蔚山広域市",
      "es": "Ulsan",
      "zh": "蔚山广域市",
      "ru": "Ульсан"
    },
    "hubNames": [
      {
        "ko": "동구 · 울주 · 남구 · 중구",
        "en": "Dong-gu · Ulju · Nam-gu",
        "ja": "東区・蔚州・南区・中区",
        "es": "Dong-gu · Ulju · Nam-gu",
        "zh": "东区 · 蔚州 · 南区 · 中区",
        "ru": "Тонгу · Ульджу · Намгу"
      }
    ]
  },
  {
    "id": "GYEONGBUK",
    "countryCode": "KR",
    "name": {
      "ko": "경상북도",
      "en": "Gyeongsangbuk-do",
      "ja": "慶尚北道",
      "es": "Gyeongsangbuk-do",
      "zh": "庆尚北道",
      "ru": "Кёнсан-Пукто"
    },
    "hubNames": [
      {
        "ko": "경주",
        "en": "Gyeongju",
        "ja": "慶州",
        "es": "Gyeongju",
        "zh": "庆州",
        "ru": "Кёнджу"
      },
      {
        "ko": "포항",
        "en": "Pohang",
        "ja": "浦項",
        "es": "Pohang",
        "zh": "浦项",
        "ru": "Пхохан"
      },
      {
        "ko": "안동",
        "en": "Andong",
        "ja": "安東",
        "es": "Andong",
        "zh": "安东",
        "ru": "Андон"
      },
      {
        "ko": "문경 · 청송",
        "en": "Mungyeong · Cheongsong",
        "ja": "聞慶・青松",
        "es": "Mungyeong · Cheongsong",
        "zh": "闻庆 · 青松",
        "ru": "Мунгён · Чхонсон"
      },
      {
        "ko": "울릉 · 독도",
        "en": "Ulleung · Dokdo",
        "ja": "鬱陵・独島（トクト）",
        "es": "Ulleung · Dokdo",
        "zh": "郁陵 · 独岛",
        "ru": "Уллындо · Токто"
      }
    ]
  },
  {
    "id": "GYEONGNAM",
    "countryCode": "KR",
    "name": {
      "ko": "경상남도",
      "en": "Gyeongsangnam-do",
      "ja": "慶尚南道",
      "es": "Gyeongsangnam-do",
      "zh": "庆尚南道",
      "ru": "Кёнсан-Намдо"
    },
    "hubNames": [
      {
        "ko": "통영",
        "en": "Tongyeong",
        "ja": "統営",
        "es": "Tongyeong",
        "zh": "统营",
        "ru": "Тхонъён"
      },
      {
        "ko": "거제",
        "en": "Geoje",
        "ja": "巨済",
        "es": "Geoje",
        "zh": "巨济",
        "ru": "Кодже"
      },
      {
        "ko": "남해",
        "en": "Namhae",
        "ja": "南海",
        "es": "Namhae",
        "zh": "南海",
        "ru": "Намхэ"
      },
      {
        "ko": "창원 · 진주",
        "en": "Changwon · Jinju",
        "ja": "昌原・晋州",
        "es": "Changwon · Jinju",
        "zh": "昌原 · 晋州",
        "ru": "Чханвон · Чинджу"
      },
      {
        "ko": "사천 · 양산 · 하동",
        "en": "Sacheon · Yangsan · Hadong",
        "ja": "泗川・梁山・河東",
        "es": "Sacheon · Yangsan · Hadong",
        "zh": "泗川 · 梁山 · 河东",
        "ru": "Сачхон · Янсан · Хадон"
      }
    ]
  },
  {
    "id": "JEONBUK",
    "countryCode": "KR",
    "name": {
      "ko": "전북특별자치도",
      "en": "Jeonbuk-do",
      "ja": "全北特別自治道",
      "es": "Jeonbuk-do",
      "zh": "全北特别自治道",
      "ru": "Чонбук"
    },
    "hubNames": [
      {
        "ko": "전주 · 군산 · 부안 · 정읍 · 남원 · 진안 · 무주",
        "en": "Jeonju · Gunsan · Buan · Jeongeup · Namwon · Jinan · Muju",
        "ja": "全州・群山・扶安・井邑・南原・鎮安・茂朱",
        "es": "Jeonju · Gunsan · Buan · Jeongeup · Namwon · Jinan · Muju",
        "zh": "全州 · 群山 · 扶安 · 井邑 · 南原 · 镇安 · 茂朱",
        "ru": "Чонджу · Кунсан · Пуан · Чонып · Намвон · Чинан · Муджу"
      }
    ]
  },
  {
    "id": "JEONNAM",
    "countryCode": "KR",
    "name": {
      "ko": "전라남도",
      "en": "Jeollanam-do",
      "ja": "全羅南道",
      "es": "Jeollanam-do",
      "zh": "全罗南道",
      "ru": "Чолла-Намдо"
    },
    "hubNames": [
      {
        "ko": "여수",
        "en": "Yeosu",
        "ja": "麗水",
        "es": "Yeosu",
        "zh": "丽水",
        "ru": "Ёсу"
      },
      {
        "ko": "순천",
        "en": "Suncheon",
        "ja": "順天",
        "es": "Suncheon",
        "zh": "顺天",
        "ru": "Сунчхон"
      },
      {
        "ko": "담양 · 보성",
        "en": "Damyang · Boseong",
        "ja": "潭陽・宝城",
        "es": "Damyang · Boseong",
        "zh": "潭阳 · 宝城",
        "ru": "Тамян · Посон"
      },
      {
        "ko": "목포 · 신안",
        "en": "Mokpo · Sinan",
        "ja": "木浦・新安",
        "es": "Mokpo · Sinan",
        "zh": "木浦 · 新安",
        "ru": "Мокпхо · Синан"
      }
    ]
  },
  {
    "id": "GWANGJU",
    "countryCode": "KR",
    "name": {
      "ko": "광주광역시",
      "en": "Gwangju",
      "ja": "光州広域市",
      "es": "Gwangju",
      "zh": "光州广域市",
      "ru": "Кванджу"
    },
    "hubNames": [
      {
        "ko": "동구 · 남구 · 광산 · 무등산",
        "en": "Dong-gu · Nam-gu · Mudeungsan",
        "ja": "東区・南区・光山・無等山",
        "es": "Dong-gu · Nam-gu · Mudeungsan",
        "zh": "东区 · 南区 · 光山 · 无等山",
        "ru": "Тонгу · Намгу · Мудынсан"
      }
    ]
  },
  {
    "id": "JEJU",
    "countryCode": "KR",
    "name": {
      "ko": "제주특별자치도",
      "en": "Jeju",
      "ja": "済州特別自治道",
      "es": "Jeju",
      "zh": "济州特别自治道",
      "ru": "Чеджу"
    },
    "hubNames": [
      {
        "ko": "제주시 동부 (성산 · 구좌 · 조천 · 우도)",
        "en": "East Jeju (Seongsan · Gujwa · Udo)",
        "ja": "済州東部（城山・旧左・朝天・牛島）",
        "es": "Jeju Este (Seongsan · Gujwa · Udo)",
        "zh": "济州东部（城山 · 旧左 · 朝天 · 牛岛）",
        "ru": "Восточный Чеджу (Сонсан · Куджва · Удо)"
      },
      {
        "ko": "서귀포 · 제주시 서부 (중문 · 애월 · 한림 · 한라산)",
        "en": "Seogwipo & West Jeju (Jungmun · Aewol · Hallasan)",
        "ja": "西帰浦・済州西部（中文・涯月・翰林・漢拏山）",
        "es": "Seogwipo y Jeju Oeste (Jungmun · Aewol · Hallasan)",
        "zh": "西归浦 · 济州西部（中文 · 涯月 · 翰林 · 汉拿山）",
        "ru": "Согвипхо и Западный Чеджу (Чунмун · Эволь · Халласан)"
      }
    ]
  },
  {
    "id": "JP_TOKYO",
    "countryCode": "JP",
    "name": {
      "ko": "도쿄",
      "en": "Tokyo",
      "ja": "東京",
      "es": "Tokio",
      "zh": "东京",
      "ru": "Токио"
    },
    "hubNames": [
      {
        "ko": "아사쿠사 · 스미다",
        "en": "Asakusa & Sumida",
        "ja": "浅草・墨田",
        "es": "Asakusa y Sumida",
        "zh": "浅草 · 墨田",
        "ru": "Асакуса и Сумида"
      },
      {
        "ko": "시부야 · 하라주쿠 · 아오야마",
        "en": "Shibuya & Aoyama",
        "ja": "渋谷・原宿・青山",
        "es": "Shibuya y Aoyama",
        "zh": "涩谷 · 原宿 · 青山",
        "ru": "Сибуя и Аояма"
      },
      {
        "ko": "미나토 · 쓰키지 · 신주쿠",
        "en": "Minato, Tsukiji & Shinjuku",
        "ja": "港・築地・新宿",
        "es": "Minato, Tsukiji y Shinjuku",
        "zh": "港区 · 筑地 · 新宿",
        "ru": "Минато, Цукидзи и Синдзюку"
      }
    ]
  },
  {
    "id": "JP_OSAKA",
    "countryCode": "JP",
    "name": {
      "ko": "오사카",
      "en": "Osaka",
      "ja": "大阪",
      "es": "Osaka",
      "zh": "大阪",
      "ru": "Осака"
    },
    "hubNames": [
      {
        "ko": "난바 · 도톤보리 · 호리에",
        "en": "Namba, Dotonbori & Horie",
        "ja": "難波・道頓堀・堀江",
        "es": "Namba, Dotonbori y Horie",
        "zh": "难波 · 道顿堀 · 堀江",
        "ru": "Намба, Дотонбори и Хориэ"
      },
      {
        "ko": "우메다 · 오사카성 · 나카자키초",
        "en": "Umeda, Osaka Castle & Nakazakicho",
        "ja": "梅田・大阪城・中崎町",
        "es": "Umeda y Castillo de Osaka",
        "zh": "梅田 · 大阪城 · 中崎町",
        "ru": "Умеда, замок Осака и Накадзакитё"
      },
      {
        "ko": "베이에어리어 · 덴노지 · 신세카이",
        "en": "Bay Area, Tennoji & Shinsekai",
        "ja": "ベイエリア・天王寺・新世界",
        "es": "Bahía, Tennoji y Shinsekai",
        "zh": "海湾区 · 天王寺 · 新世界",
        "ru": "Бухта, Тэннодзи и Синсэкай"
      }
    ]
  },
  {
    "id": "JP_KYOTO",
    "countryCode": "JP",
    "name": {
      "ko": "교토",
      "en": "Kyoto",
      "ja": "京都",
      "es": "Kioto",
      "zh": "京都",
      "ru": "Киото"
    },
    "hubNames": [
      {
        "ko": "히가시야마 · 기온 · 후시미",
        "en": "Higashiyama, Gion & Fushimi",
        "ja": "東山・祇園・伏見",
        "es": "Higashiyama, Gion y Fushimi",
        "zh": "东山 · 祇园 · 伏见",
        "ru": "Хигасияма, Гион и Фусими"
      },
      {
        "ko": "아라시야마 · 금각사",
        "en": "Arashiyama & Kinkaku-ji",
        "ja": "嵐山・金閣寺",
        "es": "Arashiyama y Kinkaku-ji",
        "zh": "岚山 · 金阁寺",
        "ru": "Арасияма и Кинкаку-дзи"
      },
      {
        "ko": "나카교 · 니시키 · 우지 찻집",
        "en": "Central Kyoto & Nishiki",
        "ja": "中京・錦市場",
        "es": "Centro y Mercado Nishiki",
        "zh": "中京 · 锦市场",
        "ru": "Центр Киото и Нисики"
      }
    ]
  },
  {
    "id": "JP_FUKUOKA",
    "countryCode": "JP",
    "name": {
      "ko": "후쿠오카 · 규슈",
      "en": "Fukuoka & Kyushu",
      "ja": "福岡・九州",
      "es": "Fukuoka y Kyushu",
      "zh": "福冈 · 九州",
      "ru": "Фукуока и Кюсю"
    },
    "hubNames": [
      {
        "ko": "텐진 · 오호리 · 다이묘",
        "en": "Tenjin, Ohori & Daimyo",
        "ja": "天神・大濠・大名",
        "es": "Tenjin, Ohori y Daimyo",
        "zh": "天神 · 大濠 · 大名",
        "ru": "Тэндзин, Охори и Даймё"
      },
      {
        "ko": "하카타 · 나카스 · 다자이후",
        "en": "Hakata, Nakasu & Dazaifu",
        "ja": "博多・中洲・太宰府",
        "es": "Hakata, Nakasu y Dazaifu",
        "zh": "博多 · 中洲 · 太宰府",
        "ru": "Хаката, Накасу и Дадзайфу"
      },
      {
        "ko": "이토시마 · 모지코 · 유후인",
        "en": "Itoshima, Mojiko & Yufuin",
        "ja": "糸島・門司港・由布院",
        "es": "Itoshima, Mojiko y Yufuin",
        "zh": "丝岛 · 门司港 · 由布院",
        "ru": "Итосима, Модзико и Юфуин"
      }
    ]
  },
  {
    "id": "JP_HOKKAIDO",
    "countryCode": "JP",
    "name": {
      "ko": "홋카이도 · 삿포로",
      "en": "Hokkaido & Sapporo",
      "ja": "北海道・札幌",
      "es": "Hokkaido y Sapporo",
      "zh": "北海道 · 札幌",
      "ru": "Хоккайдо и Саппоро"
    },
    "hubNames": [
      {
        "ko": "삿포로 도심",
        "en": "Sapporo City",
        "ja": "札幌市内",
        "es": "Ciudad de Sapporo",
        "zh": "札幌市区",
        "ru": "Саппоро"
      },
      {
        "ko": "오타루 항구",
        "en": "Otaru Harbor",
        "ja": "小樽エリア",
        "es": "Puerto de Otaru",
        "zh": "小樽港区",
        "ru": "Порт Отару"
      },
      {
        "ko": "비에이 · 후라노 · 하코다테",
        "en": "Biei, Furano & Hakodate",
        "ja": "美瑛・富良野・函館",
        "es": "Biei, Furano y Hakodate",
        "zh": "美瑛 · 富良野 · 函馆",
        "ru": "Биэй, Фурано и Хакодатэ"
      }
    ]
  },
  {
    "id": "RU_MOSCOW",
    "countryCode": "RU",
    "name": {
      "ko": "모스크바",
      "en": "Moscow",
      "ja": "モスクワ",
      "es": "Moscú",
      "zh": "莫斯科",
      "ru": "Москва"
    },
    "hubNames": [
      {
        "ko": "트베르·크렘린",
        "en": "Center & Kremlin",
        "ja": "クレムリン周辺",
        "es": "Centro y Kremlin",
        "zh": "市中心·克里姆林",
        "ru": "Центр и Кремль"
      },
      {
        "ko": "아르바트·서부",
        "en": "Arbat & West",
        "ja": "アルバート周辺",
        "es": "Arbat y Oeste",
        "zh": "阿尔巴特·西部",
        "ru": "Арбат и Запад"
      },
      {
        "ko": "이즈마일로보·북부",
        "en": "Izmaylovo & North",
        "ja": "北東部エリア",
        "es": "Izmáilovo y Norte",
        "zh": "北部博展区",
        "ru": "Измайлово и Север"
      },
      {
        "ko": "자모스크보레치예·남부",
        "en": "Zamoskvorechye & South",
        "ja": "モスクワ川南岸",
        "es": "Zamoskvorechye",
        "zh": "南岸艺术区",
        "ru": "Замоскворечье"
      }
    ]
  },
  {
    "id": "RU_SPB",
    "countryCode": "RU",
    "name": {
      "ko": "상트페테르부르크",
      "en": "Saint Petersburg",
      "ja": "サンクトペテルブルク",
      "es": "San Petersburgo",
      "zh": "圣彼得堡",
      "ru": "Санкт-Петербург"
    },
    "hubNames": [
      {
        "ko": "궁전광장·네프스키",
        "en": "Palace Sq & Nevsky",
        "ja": "宮殿広場・ネフスキー",
        "es": "Plaza del Palacio",
        "zh": "冬宫·涅瓦大街",
        "ru": "Дворцовая и Невский"
      },
      {
        "ko": "페테르고프·푸시킨",
        "en": "Peterhof & Pushkin",
        "ja": "ペテルゴフ・プーシキン",
        "es": "Peterhof y Pushkin",
        "zh": "夏宫·叶宫",
        "ru": "Петергоф и Пушкин"
      },
      {
        "ko": "페트로파블롭스크·서부",
        "en": "Fortress & West",
        "ja": "要塞島・マリインスキー",
        "es": "Fortaleza y Oeste",
        "zh": "要塞岛·西区",
        "ru": "Крепость и Коломна"
      }
    ]
  },
  {
    "id": "RU_VLADIVOSTOK",
    "countryCode": "RU",
    "name": {
      "ko": "블라디보스토크",
      "en": "Vladivostok",
      "ja": "ウラジオストク",
      "es": "Vladivostok",
      "zh": "符拉迪沃斯托克",
      "ru": "Владивосток"
    },
    "hubNames": [
      {
        "ko": "금각만·시내",
        "en": "Center & Golden Horn",
        "ja": "中心街・金角湾",
        "es": "Centro y Cuerno de Oro",
        "zh": "市中心·金角湾",
        "ru": "Центр и Золотой Рог"
      },
      {
        "ko": "루스키·해안",
        "en": "Coast & Russky Island",
        "ja": "ルースキー島・海岸",
        "es": "Costa e Isla Russky",
        "zh": "俄罗斯岛·海岸",
        "ru": "Остров Русский и побережье"
      }
    ]
  },
  {
    "id": "RU_IRKUTSK",
    "countryCode": "RU",
    "name": {
      "ko": "이르쿠츠크 · 바이칼",
      "en": "Irkutsk & Baikal",
      "ja": "イルクーツク・バイカル",
      "es": "Irkutsk y Baikal",
      "zh": "伊尔库茨克 · 贝加尔湖",
      "ru": "Иркутск и Байкал"
    },
    "hubNames": [
      {
        "ko": "올혼섬·리스트뱐카",
        "en": "Olkhon & Listvyanka",
        "ja": "オリホン島・リストヴャンカ",
        "es": "Oljón y Listvyanka",
        "zh": "奥利洪岛·利镇",
        "ru": "Ольхон и Листвянка"
      },
      {
        "ko": "이르쿠츠크 시내",
        "en": "Irkutsk City",
        "ja": "イルクーツク市内",
        "es": "Ciudad de Irkutsk",
        "zh": "伊尔库茨克市区",
        "ru": "Иркутск"
      },
    ]
  }
];

export const SEARCH_INDEX_PLACES: SearchIndexPlace[] = [
  {
    "id": "sl-007",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": false,
    "name": {
      "ko": "경복궁",
      "en": "Gyeongbokgung Palace",
      "ja": "景福宮",
      "es": "Palacio Gyeongbokgung",
      "zh": "景福宫",
      "ru": "Дворец Кёнбоккун"
    }
  },
  {
    "id": "sl-008",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": false,
    "name": {
      "ko": "북촌한옥마을",
      "en": "Bukchon Hanok Village",
      "ja": "北村韓屋村",
      "es": "Aldea Hanok de Bukchon",
      "zh": "北村韩屋村",
      "ru": "Деревня ханок Букчхон"
    }
  },
  {
    "id": "sl-007b",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": false,
    "name": {
      "ko": "광화문광장",
      "en": "Gwanghwamun Square",
      "ja": "光化門広場",
      "es": "Plaza Gwanghwamun",
      "zh": "光化门广场",
      "ru": "Площадь Кванхвамун"
    }
  },
  {
    "id": "sl-015",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": false,
    "name": {
      "ko": "익선동 한옥거리",
      "en": "Ikseon-dong Hanok Street",
      "ja": "益善洞韓屋通り",
      "es": "Calle Hanok de Ikseon-dong",
      "zh": "益善洞韩屋街",
      "ru": "Улица ханок Иксондон"
    }
  },
  {
    "id": "sl-016",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": false,
    "name": {
      "ko": "광장시장",
      "en": "Gwangjang Market",
      "ja": "広蔵市場",
      "es": "Mercado de Gwangjang",
      "zh": "广藏市场",
      "ru": "Рынок Кванджан"
    }
  },
  {
    "id": "sl-009",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": false,
    "name": {
      "ko": "창덕궁 후원",
      "en": "Changdeokgung Secret Garden",
      "ja": "昌徳宮 後苑",
      "es": "Jardín Secreto de Changdeokgung",
      "zh": "昌德宫后苑",
      "ru": "Тайный сад Чхандоккуна"
    }
  },
  {
    "id": "sl-010",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": false,
    "name": {
      "ko": "통인시장",
      "en": "Tongin Market",
      "ja": "通仁市場",
      "es": "Mercado de Tongin",
      "zh": "通仁市场",
      "ru": "Рынок Тхонин"
    }
  },
  {
    "id": "sl-013",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "중구",
    "cityEn": "Jung-gu",
    "isCafe": false,
    "name": {
      "ko": "명동 쇼핑거리",
      "en": "Myeongdong Shopping Street",
      "ja": "明洞ショッピングストリート",
      "es": "Calle Comercial de Myeongdong",
      "zh": "明洞购物街",
      "ru": "Торговая улица Мёндон"
    }
  },
  {
    "id": "sl-012",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "용산구",
    "cityEn": "Yongsan-gu",
    "isCafe": false,
    "name": {
      "ko": "N서울타워",
      "en": "N Seoul Tower",
      "ja": "Nソウルタワー",
      "es": "Torre N de Seúl",
      "zh": "N首尔塔",
      "ru": "Башня N Сеул"
    }
  },
  {
    "id": "sl-012c",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "중구",
    "cityEn": "Jung-gu",
    "isCafe": false,
    "name": {
      "ko": "동대문디자인플라자",
      "en": "Dongdaemun Design Plaza (DDP)",
      "ja": "東大門デザインプラザ (DDP)",
      "es": "Dongdaemun Design Plaza (DDP)",
      "zh": "东大门设计广场 (DDP)",
      "ru": "Дизайн-плаза Тондэмун (DDP)"
    }
  },
  {
    "id": "sl-014",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "중구",
    "cityEn": "Jung-gu",
    "isCafe": false,
    "name": {
      "ko": "남대문시장",
      "en": "Namdaemun Market",
      "ja": "南大門市場",
      "es": "Mercado de Namdaemun",
      "zh": "南大门市场",
      "ru": "Рынок Намдэмун"
    }
  },
  {
    "id": "sl-017",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": false,
    "name": {
      "ko": "청계천",
      "en": "Cheonggyecheon Stream",
      "ja": "清渓川",
      "es": "Arroyo Cheonggyecheon",
      "zh": "清溪川",
      "ru": "Ручей Чхонгечхон"
    }
  },
  {
    "id": "sl-013b",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "중구",
    "cityEn": "Jung-gu",
    "isCafe": false,
    "name": {
      "ko": "명동성당",
      "en": "Myeongdong Cathedral",
      "ja": "明洞聖堂",
      "es": "Catedral de Myeongdong",
      "zh": "明洞圣堂",
      "ru": "Собор Мёндон"
    }
  },
  {
    "id": "sl-001",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "용산구",
    "cityEn": "Yongsan-gu",
    "isCafe": false,
    "name": {
      "ko": "이태원 관광특구",
      "en": "Itaewon Special Tourist Zone",
      "ja": "梨泰院観光特区",
      "es": "Zona Turística de Itaewon",
      "zh": "梨泰院观光特区",
      "ru": "Туристическая зона Итхэвон"
    }
  },
  {
    "id": "sl-003",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "용산구",
    "cityEn": "Yongsan-gu",
    "isCafe": false,
    "name": {
      "ko": "해방촌 신흥시장",
      "en": "Haebangchon Sinheung Market",
      "ja": "解放村 新興市場",
      "es": "Mercado Sinheung de Haebangchon",
      "zh": "解放村新兴市场",
      "ru": "Рынок Синхын в Хэбанчхоне"
    }
  },
  {
    "id": "sl-003b",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "용산구",
    "cityEn": "Yongsan-gu",
    "isCafe": true,
    "name": {
      "ko": "한남동 카페거리",
      "en": "Hannam-dong Cafe Street",
      "ja": "漢南洞カフェ通り",
      "es": "Calle de Cafés de Hannam-dong",
      "zh": "汉南洞咖啡街",
      "ru": "Улица кафе в Ханнаме"
    }
  },
  {
    "id": "sl-005",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "용산구",
    "cityEn": "Yongsan-gu",
    "isCafe": false,
    "name": {
      "ko": "국립중앙박물관",
      "en": "National Museum of Korea",
      "ja": "国立中央博物館",
      "es": "Museo Nacional de Corea",
      "zh": "韩国国立中央博物馆",
      "ru": "Национальный музей Кореи"
    }
  },
  {
    "id": "sl-006",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "용산구",
    "cityEn": "Yongsan-gu",
    "isCafe": false,
    "name": {
      "ko": "리움미술관",
      "en": "Leeum Museum of Art",
      "ja": "リウム美術館",
      "es": "Museo de Arte Leeum",
      "zh": "三星美术馆 Leeum",
      "ru": "Художественный музей Лиум"
    }
  },
  {
    "id": "sl-018",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "성동구",
    "cityEn": "Seongdong-gu",
    "isCafe": false,
    "name": {
      "ko": "성수 연무장길 팝업거리",
      "en": "Seongsu Yeonmujang-gil Pop-up Street",
      "ja": "聖水 延武場キル ポップアップ通り",
      "es": "Calle Pop-up Yeonmujang de Seongsu",
      "zh": "圣水洞演武场路快闪街",
      "ru": "Поп-ап улица Ёнмуджан в Сонсу"
    }
  },
  {
    "id": "sl-019",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "성동구",
    "cityEn": "Seongdong-gu",
    "isCafe": false,
    "name": {
      "ko": "서울숲",
      "en": "Seoul Forest",
      "ja": "ソウルの森",
      "es": "Bosque de Seúl",
      "zh": "首尔林",
      "ru": "Сеульский лес"
    }
  },
  {
    "id": "sl-020",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "송파구",
    "cityEn": "Songpa-gu",
    "isCafe": false,
    "name": {
      "ko": "롯데월드타워 서울스카이",
      "en": "Lotte World Tower Seoul Sky",
      "ja": "ロッテワールドタワー ソウルスカイ",
      "es": "Mirador Seoul Sky de Lotte World Tower",
      "zh": "乐天世界塔 Seoul Sky",
      "ru": "Смотровая площадка Seoul Sky"
    }
  },
  {
    "id": "sl-021",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "송파구",
    "cityEn": "Songpa-gu",
    "isCafe": false,
    "name": {
      "ko": "롯데월드 어드벤처",
      "en": "Lotte World Adventure",
      "ja": "ロッテワールド アドベンチャー",
      "es": "Lotte World Adventure",
      "zh": "乐天世界冒险乐园",
      "ru": "Парк аттракционов Lotte World"
    }
  },
  {
    "id": "sl-021b",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "송파구",
    "cityEn": "Songpa-gu",
    "isCafe": false,
    "name": {
      "ko": "석촌호수",
      "en": "Seokchon Lake",
      "ja": "石村湖",
      "es": "Lago Seokchon",
      "zh": "石村湖",
      "ru": "Озеро Сокчхон"
    }
  },
  {
    "id": "sl-022",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "강남구",
    "cityEn": "Gangnam-gu",
    "isCafe": false,
    "name": {
      "ko": "코엑스 별마당 도서관",
      "en": "Starfield Library COEX",
      "ja": "COEX ピョルマダン図書館",
      "es": "Biblioteca Starfield COEX",
      "zh": "COEX 星空图书馆",
      "ru": "Библиотека Starfield COEX"
    }
  },
  {
    "id": "sl-022b",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "강남구",
    "cityEn": "Gangnam-gu",
    "isCafe": false,
    "name": {
      "ko": "압구정 로데오",
      "en": "Apgujeong Rodeo Street",
      "ja": "狎鴎亭ロデオ通り",
      "es": "Calle Apgujeong Rodeo",
      "zh": "狎鸥亭罗德奥街",
      "ru": "Улица Апкучжон Родео"
    }
  },
  {
    "id": "sl-027b",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "영등포구",
    "cityEn": "Yeongdeungpo-gu",
    "isCafe": false,
    "name": {
      "ko": "더현대 서울",
      "en": "The Hyundai Seoul",
      "ja": "ザ・現代ソウル",
      "es": "The Hyundai Seoul",
      "zh": "首尔现代百货",
      "ru": "Торговый центр The Hyundai Seoul"
    }
  },
  {
    "id": "sl-027",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "영등포구",
    "cityEn": "Yeongdeungpo-gu",
    "isCafe": false,
    "name": {
      "ko": "여의도한강공원",
      "en": "Yeouido Hangang Park",
      "ja": "汝矣島漢江公園",
      "es": "Parque Hangang de Yeouido",
      "zh": "汝矣岛汉江公园",
      "ru": "Парк Ханган в Ёыйдо"
    }
  },
  {
    "id": "sl-024",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "마포구",
    "cityEn": "Mapo-gu",
    "isCafe": false,
    "name": {
      "ko": "홍대 레드로드",
      "en": "Hongdae Red Road",
      "ja": "弘大レッドロード",
      "es": "Red Road de Hongdae",
      "zh": "弘大红路",
      "ru": "Улица Red Road в Хондэ"
    }
  },
  {
    "id": "sl-025",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "마포구",
    "cityEn": "Mapo-gu",
    "isCafe": false,
    "name": {
      "ko": "연남동 경의선숲길",
      "en": "Yeonnam Gyeongui Line Forest Park",
      "ja": "延南洞 京義線森の道",
      "es": "Parque Lineal Gyeongui (Yeonnam)",
      "zh": "延南洞京义线林荫道",
      "ru": "Лесной парк Кёнъисон в Ённамдоне"
    }
  },
  {
    "id": "sl-028",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "서초구",
    "cityEn": "Seocho-gu",
    "isCafe": false,
    "name": {
      "ko": "반포한강공원 달빛무지개분수",
      "en": "Banpo Moonlight Rainbow Fountain",
      "ja": "盤浦漢江公園 月光レインボー噴水",
      "es": "Fuente Arcoíris de Banpo",
      "zh": "盘浦汉江公园月光彩虹喷泉",
      "ru": "Радужный фонтан на мосту Панпхо"
    }
  },
  {
    "id": "sl-cafe-01",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "성동구",
    "cityEn": "Seongdong-gu",
    "isCafe": true,
    "name": {
      "ko": "누데이크 성수",
      "en": "NUDAKE Seongsu",
      "ja": "ヌデイク 聖水",
      "es": "NUDAKE Seongsu",
      "zh": "NUDAKE 圣水店",
      "ru": "NUDAKE Сонсу"
    }
  },
  {
    "id": "sl-cafe-02",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "성동구",
    "cityEn": "Seongdong-gu",
    "isCafe": true,
    "name": {
      "ko": "베통 성수",
      "en": "Beton Seongsu",
      "ja": "ベトン 聖水",
      "es": "Beton Seongsu",
      "zh": "Beton 圣水盐面包",
      "ru": "Beton Сонсу"
    }
  },
  {
    "id": "sl-cafe-03",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "성동구",
    "cityEn": "Seongdong-gu",
    "isCafe": true,
    "name": {
      "ko": "카페 어니언 성수",
      "en": "Cafe Onion Seongsu",
      "ja": "カフェ オニオン 聖水",
      "es": "Cafe Onion Seongsu",
      "zh": "Cafe Onion 圣水店",
      "ru": "Cafe Onion Сонсу"
    }
  },
  {
    "id": "sl-cafe-04",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": true,
    "name": {
      "ko": "카페 어니언 안국",
      "en": "Cafe Onion Anguk",
      "ja": "カフェ オニオン 安国",
      "es": "Cafe Onion Anguk",
      "zh": "Cafe Onion 安国韩屋店",
      "ru": "Cafe Onion Ангук"
    }
  },
  {
    "id": "sl-cafe-05",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "성동구",
    "cityEn": "Seongdong-gu",
    "isCafe": true,
    "name": {
      "ko": "성수 대림창고",
      "en": "Daelim Changgo Gallery Cafe",
      "ja": "聖水 大林倉庫ギャラリーカフェ",
      "es": "Daelim Changgo Seongsu",
      "zh": "圣水洞大林仓库画廊咖啡",
      "ru": "Галерея-кафе Дэрим Чанго"
    }
  },
  {
    "id": "sl-cafe-06",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "성동구",
    "cityEn": "Seongdong-gu",
    "isCafe": true,
    "name": {
      "ko": "5to7 성수본점",
      "en": "5to7 Seongsu Flagship",
      "ja": "5to7 聖水本店",
      "es": "5to7 Seongsu",
      "zh": "5to7 圣水总店",
      "ru": "5to7 Сонсу"
    }
  },
  {
    "id": "sl-cafe-07",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "마포구",
    "cityEn": "Mapo-gu",
    "isCafe": true,
    "name": {
      "ko": "카페 잼잼 연남",
      "en": "Cafe Jamjam Yeonnam",
      "ja": "カフェ ジャムジャム 延南",
      "es": "Cafe Jamjam Yeonnam",
      "zh": "Cafe Jamjam 延南店",
      "ru": "Cafe Jamjam Ённам"
    }
  },
  {
    "id": "sl-cafe-08",
    "countryCode": "KR",
    "provinceCode": "SEOUL",
    "cityKo": "종로구",
    "cityEn": "Jongno-gu",
    "isCafe": true,
    "name": {
      "ko": "한옥랑솜 익선",
      "en": "Hanok Langsom Ikseon",
      "ja": "韓屋ランソム 益善洞",
      "es": "Hanok Langsom Ikseon",
      "zh": "韩屋Langsom 益善洞店",
      "ru": "Hanok Langsom Иксон"
    }
  },
  {
    "id": "ic-001",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "영종도",
    "cityEn": "Yeongjongdo",
    "isCafe": false,
    "name": {
      "ko": "영종도 인스파이어 엔터테인먼트 리조트 오로라",
      "en": "Inspire Resort Aurora Incheon",
      "ja": "インスパイア・リゾート オーロラ",
      "es": "Inspire Resort Aurora",
      "zh": "永宗岛迎仕柏度假城极光道",
      "ru": "Курорт Inspire Аврора"
    }
  },
  {
    "id": "ic-001b",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "영종도",
    "cityEn": "Yeongjongdo",
    "isCafe": false,
    "name": {
      "ko": "을왕리해수욕장",
      "en": "Eurwangni Beach",
      "ja": "乙旺里海水浴場",
      "es": "Playa de Eurwangni",
      "zh": "乙旺里海水浴场",
      "ru": "Пляж Ырванни"
    }
  },
  {
    "id": "ic-002",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "송도",
    "cityEn": "Songdo",
    "isCafe": false,
    "name": {
      "ko": "송도 센트럴파크",
      "en": "Songdo Central Park",
      "ja": "松島セントラルパーク",
      "es": "Central Park de Songdo",
      "zh": "松岛中央公园",
      "ru": "Центральный парк Сондо"
    }
  },
  {
    "id": "ic-003",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "중구",
    "cityEn": "Jung-gu",
    "isCafe": false,
    "name": {
      "ko": "인천 차이나타운",
      "en": "Incheon Chinatown",
      "ja": "仁川チャイナタウン",
      "es": "Barrio Chino de Incheon",
      "zh": "仁川唐人街",
      "ru": "Чайнатаун в Инчхоне"
    }
  },
  {
    "id": "ic-004",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "중구",
    "cityEn": "Jung-gu",
    "isCafe": false,
    "name": {
      "ko": "월미도",
      "en": "Wolmido Island",
      "ja": "月尾島",
      "es": "Isla Wolmido",
      "zh": "月尾岛",
      "ru": "Остров Вольмидо"
    }
  },
  {
    "id": "ic-004b",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "남동구",
    "cityEn": "Namdong-gu",
    "isCafe": false,
    "name": {
      "ko": "소래포구 종합어시장",
      "en": "Soraepogu Fish Market",
      "ja": "蘇莱浦口総合魚市場",
      "es": "Mercado de Pescado Soraepogu",
      "zh": "苏莱浦口综合鱼市场",
      "ru": "Рыбный рынок Сорэпхогу"
    }
  },
  {
    "id": "ic-005",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "강화군",
    "cityEn": "Ganghwa-gun",
    "isCafe": false,
    "name": {
      "ko": "강화 루지",
      "en": "Ganghwa Seaside Luge",
      "ja": "江華シーサイドルージュ",
      "es": "Luge Marino de Ganghwa",
      "zh": "江华岛斜坡滑车",
      "ru": "Морской лудж Канхва"
    }
  },
  {
    "id": "ic-005b",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "강화군",
    "cityEn": "Ganghwa-gun",
    "isCafe": false,
    "name": {
      "ko": "강화 교동도 대룡시장",
      "en": "Gyodongdo Daeryong Market",
      "ja": "江華 喬桐島 大龍市場",
      "es": "Mercado Daeryong de Gyodongdo",
      "zh": "江华乔桐岛大龙市场",
      "ru": "Ретро-рынок Тэрён на острове Кёдондо"
    }
  },
  {
    "id": "ic-cafe-01",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "강화",
    "cityEn": "Ganghwa",
    "isCafe": true,
    "name": {
      "ko": "강화 조양방직",
      "en": "Joyang Bangjik Vintage Cafe",
      "ja": "江華 朝陽紡織カフェ",
      "es": "Cafe Joyang Bangjik",
      "zh": "江华岛朝阳纺织复古咖啡馆",
      "ru": "Ретро-кафе Чоян Банджик"
    }
  },
  {
    "id": "ic-cafe-02",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "영종도",
    "cityEn": "Yeongjongdo",
    "isCafe": true,
    "name": {
      "ko": "영종도 바다앞테라스",
      "en": "Badaap Terrace Cafe",
      "ja": "永宗島 パダアプテラス",
      "es": "Badaap Terrace Cafe",
      "zh": "永宗岛海前露台咖啡馆",
      "ru": "Терраса-кафе Badaap на Ёнджондо"
    }
  },
  {
    "id": "ic-cafe-03",
    "countryCode": "KR",
    "provinceCode": "INCHEON",
    "cityKo": "송도",
    "cityEn": "Songdo",
    "isCafe": true,
    "name": {
      "ko": "송도 포레스트아웃팅스",
      "en": "Forest Outings Songdo",
      "ja": "松島 フォレストアウティングス",
      "es": "Forest Outings Songdo",
      "zh": "松岛 Forest Outings 植物园咖啡",
      "ru": "Ботаническое кафе Forest Outings"
    }
  },
  {
    "id": "gg-001",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "수원",
    "cityEn": "Suwon",
    "isCafe": false,
    "name": {
      "ko": "수원화성",
      "en": "Suwon Hwaseong Fortress",
      "ja": "水原華城",
      "es": "Fortaleza de Hwaseong",
      "zh": "水原华城",
      "ru": "Крепость Хвасон в Сувоне"
    }
  },
  {
    "id": "gg-001b",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "수원",
    "cityEn": "Suwon",
    "isCafe": false,
    "name": {
      "ko": "수원 행리단길",
      "en": "Suwon Haengnidan-gil",
      "ja": "水原 行理団キル",
      "es": "Calle Haengnidan-gil",
      "zh": "水原行理团路",
      "ru": "Улица Хэннидан-гиль в Сувоне"
    }
  },
  {
    "id": "gg-001c",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "수원",
    "cityEn": "Suwon",
    "isCafe": false,
    "name": {
      "ko": "스타필드 수원 별마당 도서관",
      "en": "Starfield Suwon Library",
      "ja": "スターフィールド水原 ピョルマダン図書館",
      "es": "Biblioteca Starfield Suwon",
      "zh": "水原星空图书馆",
      "ru": "Библиотека Starfield в Сувоне"
    }
  },
  {
    "id": "gg-002",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "용인",
    "cityEn": "Yongin",
    "isCafe": false,
    "name": {
      "ko": "에버랜드",
      "en": "Everland Theme Park",
      "ja": "エバーランド",
      "es": "Parque Temático Everland",
      "zh": "爱宝乐园",
      "ru": "Парк аттракционов Эверленд"
    }
  },
  {
    "id": "gg-003",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "용인",
    "cityEn": "Yongin",
    "isCafe": false,
    "name": {
      "ko": "한국민속촌",
      "en": "Korean Folk Village",
      "ja": "韓国民俗村",
      "es": "Aldea Folclórica Coreana",
      "zh": "韩国民俗村",
      "ru": "Корейская фольклорная деревня"
    }
  },
  {
    "id": "gg-003b",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "수원",
    "cityEn": "Suwon",
    "isCafe": false,
    "name": {
      "ko": "광교호수공원",
      "en": "Gwanggyo Lake Park",
      "ja": "光教湖水公園",
      "es": "Parque del Lago Gwanggyo",
      "zh": "光教湖水公园",
      "ru": "Озёрный парк Квангё"
    }
  },
  {
    "id": "gg-003c",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "화성",
    "cityEn": "Hwaseong",
    "isCafe": false,
    "name": {
      "ko": "동탄호수공원",
      "en": "Dongtan Lake Park",
      "ja": "東灘湖水公園",
      "es": "Parque del Lago Dongtan",
      "zh": "东滩湖水公园",
      "ru": "Озёрный парк Тонтхан"
    }
  },
  {
    "id": "gg-004",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "광명",
    "cityEn": "Gwangmyeong",
    "isCafe": false,
    "name": {
      "ko": "광명동굴",
      "en": "Gwangmyeong Cave",
      "ja": "光明洞窟",
      "es": "Cueva de Gwangmyeong",
      "zh": "光明洞窟",
      "ru": "Пещера Кванмён"
    }
  },
  {
    "id": "gg-005",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "시흥",
    "cityEn": "Siheung",
    "isCafe": false,
    "name": {
      "ko": "시흥 오이도 빨강등대",
      "en": "Oido Red Lighthouse",
      "ja": "始興 烏耳島 赤い灯台",
      "es": "Faro Rojo de Oido",
      "zh": "始兴乌耳岛红灯塔",
      "ru": "Красный маяк Оидо"
    }
  },
  {
    "id": "gg-005b",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "시흥",
    "cityEn": "Siheung",
    "isCafe": false,
    "name": {
      "ko": "거북섬 웨이브파크",
      "en": "Siheung Wave Park",
      "ja": "コブク島 ウェーブパーク",
      "es": "Wave Park Isla Tortuga",
      "zh": "始兴龟岛冲浪公园",
      "ru": "Аквапарк Wave Park на острове Черепахи"
    }
  },
  {
    "id": "gg-005c",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "화성",
    "cityEn": "Hwaseong",
    "isCafe": false,
    "name": {
      "ko": "화성 제부도",
      "en": "Jebudo Island",
      "ja": "華城 済扶島",
      "es": "Isla Jebudo",
      "zh": "华城济扶岛",
      "ru": "Остров Чебудо"
    }
  },
  {
    "id": "gg-005d",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "화성",
    "cityEn": "Hwaseong",
    "isCafe": false,
    "name": {
      "ko": "서해랑 제부도 해상케이블카",
      "en": "Seohaerang Jebudo Cable Car",
      "ja": "西海浪 済扶島海上ケーブルカー",
      "es": "Teleférico Marino Seohaerang Jebudo",
      "zh": "西海浪济扶岛海上缆车",
      "ru": "Морская канатная дорога Сохэран Чебудо"
    }
  },
  {
    "id": "gg-006",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "파주",
    "cityEn": "Paju",
    "isCafe": false,
    "name": {
      "ko": "파주 헤이리 예술마을",
      "en": "Paju Heyri Art Valley",
      "ja": "坡州 ヘイリ芸術村",
      "es": "Valle de Arte Heyri de Paju",
      "zh": "坡州 Heyri 艺术村",
      "ru": "Арт-деревня Хейри в Пхаджу"
    }
  },
  {
    "id": "gg-007",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "파주",
    "cityEn": "Paju",
    "isCafe": false,
    "name": {
      "ko": "임진각 평화누리공원",
      "en": "Imjingak Pyeonghoa Nuri Park",
      "ja": "臨津閣 平和ヌリ公園",
      "es": "Parque Pyeonghoa Nuri Imjingak",
      "zh": "临津阁和平世界公园",
      "ru": "Парк Имджингак Пхёнхва-Нури"
    }
  },
  {
    "id": "gg-007b",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "파주",
    "cityEn": "Paju",
    "isCafe": false,
    "name": {
      "ko": "마장호수 출렁다리",
      "en": "Majang Lake Suspension Bridge",
      "ja": "馬場湖水 吊り橋",
      "es": "Puente Colgante del Lago Majang",
      "zh": "马场湖水吊桥",
      "ru": "Подвесной мост на озере Маджан"
    }
  },
  {
    "id": "gg-008",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "포천",
    "cityEn": "Pocheon",
    "isCafe": false,
    "name": {
      "ko": "포천 아트밸리",
      "en": "Pocheon Art Valley",
      "ja": "抱川アートバレー",
      "es": "Valle de Arte de Pocheon",
      "zh": "抱川艺术谷",
      "ru": "Арт-долина Пхочхон"
    }
  },
  {
    "id": "gg-008b",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "포천",
    "cityEn": "Pocheon",
    "isCafe": false,
    "name": {
      "ko": "산정호수",
      "en": "Sanjeong Lake",
      "ja": "山井湖水",
      "es": "Lago Sanjeong",
      "zh": "山井湖水",
      "ru": "Озеро Санджон"
    }
  },
  {
    "id": "gg-009",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "가평",
    "cityEn": "Gapyeong",
    "isCafe": false,
    "name": {
      "ko": "가평 아침고요수목원",
      "en": "The Garden of Morning Calm",
      "ja": "加平 アチムゴヨ樹木園",
      "es": "Jardín de la Calma Matutina",
      "zh": "加平晨静树木园",
      "ru": "Сад утреннего спокойствия"
    }
  },
  {
    "id": "gg-009b",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "가평",
    "cityEn": "Gapyeong",
    "isCafe": false,
    "name": {
      "ko": "쁘띠프랑스",
      "en": "Petite France",
      "ja": "プチフランス",
      "es": "Petite France",
      "zh": "加平小法国村",
      "ru": "Маленькая Франция"
    }
  },
  {
    "id": "gg-010",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "양평",
    "cityEn": "Yangpyeong",
    "isCafe": false,
    "name": {
      "ko": "양평 두물머리",
      "en": "Yangpyeong Dumulmeori",
      "ja": "楊平 トゥムルモリ",
      "es": "Dumulmeori de Yangpyeong",
      "zh": "杨平两水头",
      "ru": "Мыс Тумульмори в Янпхёне"
    }
  },
  {
    "id": "gg-013",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "양평",
    "cityEn": "Yangpyeong",
    "isCafe": false,
    "name": {
      "ko": "세미원",
      "en": "Semiyuan Lotus Garden",
      "ja": "洗美苑",
      "es": "Jardín de Loto Semiyuan",
      "zh": "杨平洗美苑",
      "ru": "Сад лотосов Семивон"
    }
  },
  {
    "id": "gg-cafe-01",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "파주",
    "cityEn": "Paju",
    "isCafe": true,
    "name": {
      "ko": "파주 더티트렁크",
      "en": "Dirty Trunk Paju",
      "ja": "坡州 ダーティートランク",
      "es": "Dirty Trunk Paju",
      "zh": "坡州 Dirty Trunk 仓库咖啡",
      "ru": "Dirty Trunk Пхаджу"
    }
  },
  {
    "id": "gg-cafe-02",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "남양주",
    "cityEn": "Namyangju",
    "isCafe": true,
    "name": {
      "ko": "남양주 나인블럭 팔당점",
      "en": "9BLOCK Paldang View Cafe",
      "ja": "南楊州 ナインブロック 八堂店",
      "es": "9BLOCK Paldang",
      "zh": "南杨州 9BLOCK 八堂江景咖啡",
      "ru": "9BLOCK Пальдан"
    }
  },
  {
    "id": "gg-cafe-03",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "용인",
    "cityEn": "Yongin",
    "isCafe": true,
    "name": {
      "ko": "용인 어로프슬라이스피스",
      "en": "A Loaf Slice Piece",
      "ja": "龍仁 アローフスライスピース",
      "es": "A Loaf Slice Piece",
      "zh": "龙仁 A Loaf Slice Piece 烘焙咖啡",
      "ru": "A Loaf Slice Piece Йонъин"
    }
  },
  {
    "id": "gg-cafe-04",
    "countryCode": "KR",
    "provinceCode": "GYEONGGI",
    "cityKo": "수원",
    "cityEn": "Suwon",
    "isCafe": true,
    "name": {
      "ko": "수원 정지영커피로스터즈",
      "en": "Jungjiyoung Coffee Roasters",
      "ja": "水原 チョンジヨン・コーヒーロースターズ",
      "es": "Jungjiyoung Coffee Roasters",
      "zh": "水原 郑智英咖啡烘焙行宫店",
      "ru": "Jungjiyoung Coffee Roasters"
    }
  },
  {
    "id": "gw-001",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": false,
    "name": {
      "ko": "강릉 경포해변",
      "en": "Gyeongpo Beach",
      "ja": "江陵 鏡浦ビーチ",
      "es": "Playa de Gyeongpo",
      "zh": "江陵镜浦海滩",
      "ru": "Пляж Кёнпхо в Канныне"
    }
  },
  {
    "id": "gw-001b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": true,
    "name": {
      "ko": "안목해변 커피거리",
      "en": "Anmok Beach Coffee Street",
      "ja": "安木海岸コーヒー通り",
      "es": "Calle del Café de Anmok",
      "zh": "江陵安木海边咖啡街",
      "ru": "Кофейная улица пляжа Анмок"
    }
  },
  {
    "id": "gw-002",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": false,
    "name": {
      "ko": "강릉 아르떼뮤지엄",
      "en": "Arte Museum Gangneung",
      "ja": "江陵アルテミュージアム",
      "es": "Museo Arte de Gangneung",
      "zh": "江陵 Arte Museum",
      "ru": "Музей Arte Каннын"
    }
  },
  {
    "id": "gw-002b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": false,
    "name": {
      "ko": "강릉중앙시장",
      "en": "Gangneung Jungang Market",
      "ja": "江陵中央市場",
      "es": "Mercado Jungang de Gangneung",
      "zh": "江陵中央市场",
      "ru": "Центральный рынок Каннына"
    }
  },
  {
    "id": "gw-002c",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": false,
    "name": {
      "ko": "안반데기",
      "en": "Anbandegi Starry Highland",
      "ja": "江陵 アンバンデギ",
      "es": "Altiplano de Anbandegi",
      "zh": "江陵安半德高地",
      "ru": "Высокогорье Анбандэги"
    }
  },
  {
    "id": "gw-009",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "동해",
    "cityEn": "Donghae",
    "isCafe": false,
    "name": {
      "ko": "동해 도째비골 스카이밸리",
      "en": "Dojjaebigol Sky Valley",
      "ja": "東海 トッチェビゴル スカイバレー",
      "es": "Sky Valley Dojjaebigol",
      "zh": "东海鬼怪谷天空步道",
      "ru": "Небесная долина Точчэбиголь"
    }
  },
  {
    "id": "gw-009b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "동해",
    "cityEn": "Donghae",
    "isCafe": false,
    "name": {
      "ko": "묵호 논골담길",
      "en": "Mukho Nongoldam-gil",
      "ja": "墨湖 ノンゴルダムキル",
      "es": "Sendero Mukho Nongoldam-gil",
      "zh": "墨湖水巷壁画村",
      "ru": "Улочки Нонгольдам-гиль в Мукхо"
    }
  },
  {
    "id": "gw-010",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "동해",
    "cityEn": "Donghae",
    "isCafe": false,
    "name": {
      "ko": "무릉별유천지",
      "en": "Mureung Byeolyucheonji",
      "ja": "武陵別有天地",
      "es": "Mureung Byeolyucheonji",
      "zh": "东海武陵别有天地",
      "ru": "Комплекс Мурын Пёрючхонджи"
    }
  },
  {
    "id": "gw-011",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "삼척",
    "cityEn": "Samcheok",
    "isCafe": false,
    "name": {
      "ko": "삼척 장호항",
      "en": "Samcheok Jangho Port",
      "ja": "三陟 荘湖港",
      "es": "Puerto de Jangho",
      "zh": "三陟庄湖港",
      "ru": "Бухта Чанхо в Самчхоке"
    }
  },
  {
    "id": "gw-011b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "삼척",
    "cityEn": "Samcheok",
    "isCafe": false,
    "name": {
      "ko": "삼척 해상케이블카",
      "en": "Samcheok Marine Cable Car",
      "ja": "三陟海上ケーブルカー",
      "es": "Teleférico Marino de Samcheok",
      "zh": "三陟海上缆车",
      "ru": "Морская канатная дорога Самчхок"
    }
  },
  {
    "id": "gw-003",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "속초",
    "cityEn": "Sokcho",
    "isCafe": false,
    "name": {
      "ko": "속초관광수산시장",
      "en": "Sokcho Tourist & Fishery Market",
      "ja": "束草観光水産市場",
      "es": "Mercado Turístico de Sokcho",
      "zh": "束草观光水产市场",
      "ru": "Туристический рынок Сокчхо"
    }
  },
  {
    "id": "gw-004",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "속초",
    "cityEn": "Sokcho",
    "isCafe": false,
    "name": {
      "ko": "설악산 국립공원",
      "en": "Seoraksan National Park",
      "ja": "雪岳山国立公園",
      "es": "Parque Nacional Seoraksan",
      "zh": "雪岳山国立公园",
      "ru": "Национальный парк Сораксан"
    }
  },
  {
    "id": "gw-004b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "속초",
    "cityEn": "Sokcho",
    "isCafe": false,
    "name": {
      "ko": "영금정",
      "en": "Yeonggeumjeong Sunrise Pavilion",
      "ja": "束草 霊琴亭",
      "es": "Pabellón Yeonggeumjeong",
      "zh": "束草灵琴亭",
      "ru": "Павильон Ёнгымджон"
    }
  },
  {
    "id": "gw-004c",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "속초",
    "cityEn": "Sokcho",
    "isCafe": false,
    "name": {
      "ko": "속초아이",
      "en": "Sokcho Eye Ferris Wheel",
      "ja": "ソクチョアイ大観覧車",
      "es": "Noria Sokcho Eye",
      "zh": "束草之眼摩天轮",
      "ru": "Колесо обозрения Sokcho Eye"
    }
  },
  {
    "id": "gw-005",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "양양",
    "cityEn": "Yangyang",
    "isCafe": false,
    "name": {
      "ko": "양양 서피비치",
      "en": "Yangyang Surfyy Beach",
      "ja": "襄陽 サーフィービーチ",
      "es": "Playa Surfyy de Yangyang",
      "zh": "襄阳冲浪海滩 (Surfyy Beach)",
      "ru": "Сёрф-пляж Surfyy в Янъяне"
    }
  },
  {
    "id": "gw-005b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "양양",
    "cityEn": "Yangyang",
    "isCafe": false,
    "name": {
      "ko": "낙산사",
      "en": "Naksansa Temple",
      "ja": "襄陽 洛山寺",
      "es": "Templo Naksansa",
      "zh": "襄阳洛山寺",
      "ru": "Храм Наксанса"
    }
  },
  {
    "id": "gw-006",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "춘천",
    "cityEn": "Chuncheon",
    "isCafe": false,
    "name": {
      "ko": "남이섬",
      "en": "Nami Island",
      "ja": "南怡島",
      "es": "Isla Nami",
      "zh": "南怡岛",
      "ru": "Остров Нами"
    }
  },
  {
    "id": "gw-006b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "춘천",
    "cityEn": "Chuncheon",
    "isCafe": false,
    "name": {
      "ko": "레고랜드 코리아",
      "en": "LEGOLAND Korea Resort",
      "ja": "レゴランド・コリア",
      "es": "LEGOLAND Corea",
      "zh": "韩国乐高乐园",
      "ru": "Парк развлечений LEGOLAND Корея"
    }
  },
  {
    "id": "gw-006c",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "춘천",
    "cityEn": "Chuncheon",
    "isCafe": false,
    "name": {
      "ko": "강촌레일파크",
      "en": "Gangchon Rail Park",
      "ja": "江村レールパーク",
      "es": "Gangchon Rail Park",
      "zh": "江村铁路自行车公园",
      "ru": "Рельсовый парк Канчхон"
    }
  },
  {
    "id": "gw-012",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "홍천",
    "cityEn": "Hongcheon",
    "isCafe": false,
    "name": {
      "ko": "홍천 알파카월드",
      "en": "Hongcheon Alpaca World",
      "ja": "洪川 アルパカワールド",
      "es": "Alpaca World de Hongcheon",
      "zh": "洪川羊驼牧场",
      "ru": "Парк альпак в Хончхоне"
    }
  },
  {
    "id": "gw-007b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "인제",
    "cityEn": "Inje",
    "isCafe": false,
    "name": {
      "ko": "인제 원대리 자작나무숲",
      "en": "Wondae-ri Birch Forest",
      "ja": "麟蹄 院垈里 白樺の森",
      "es": "Bosque de Abedules de Wondae-ri",
      "zh": "麟蹄院垈里白桦林",
      "ru": "Берёзовый лес Вондэри в Индже"
    }
  },
  {
    "id": "gw-013",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "철원",
    "cityEn": "Cheorwon",
    "isCafe": false,
    "name": {
      "ko": "철원 한탄강 주상절리길",
      "en": "Hantangang Columnar Joint Trail",
      "ja": "鉄原 漢灘江 柱状節理の道",
      "es": "Sendero de Columnas Basálticas Hantangang",
      "zh": "铁原汉滩江柱状节理栈道",
      "ru": "Тропа вдоль базальтовых скал Хантанан"
    }
  },
  {
    "id": "gw-013b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "철원",
    "cityEn": "Cheorwon",
    "isCafe": false,
    "name": {
      "ko": "철원 한탄강 은하수교",
      "en": "Hantangang Eunhasugyo Bridge",
      "ja": "鉄原 漢灘江 銀河水橋",
      "es": "Puente Colgante Eunhasugyo",
      "zh": "铁原汉滩江银河水桥",
      "ru": "Мост Ынхасугё через Хантанан"
    }
  },
  {
    "id": "gw-007",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "평창",
    "cityEn": "Pyeongchang",
    "isCafe": false,
    "name": {
      "ko": "평창 대관령 양떼목장",
      "en": "Daegwallyeong Sheep Farm",
      "ja": "平昌 大関嶺羊牧場",
      "es": "Granja de Ovejas Daegwallyeong",
      "zh": "平昌大关岭羊群牧场",
      "ru": "Овечья ферма Тэгваллён"
    }
  },
  {
    "id": "gw-007c",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "평창",
    "cityEn": "Pyeongchang",
    "isCafe": false,
    "name": {
      "ko": "대관령 하늘목장",
      "en": "Daegwallyeong Sky Ranch",
      "ja": "平昌 大関嶺スカイ牧場",
      "es": "Rancho Sky de Daegwallyeong",
      "zh": "大关岭天空牧场",
      "ru": "Небесное ранчо Тэгваллён"
    }
  },
  {
    "id": "gw-008",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "원주",
    "cityEn": "Wonju",
    "isCafe": false,
    "name": {
      "ko": "원주 소금산 그랜드밸리",
      "en": "Sogeumsan Grand Valley",
      "ja": "原州 小金山グランドバレー",
      "es": "Gran Valle Sogeumsan",
      "zh": "原州小金山大峡谷",
      "ru": "Гранд-Каньон Согымсан"
    }
  },
  {
    "id": "gw-008b",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "원주",
    "cityEn": "Wonju",
    "isCafe": false,
    "name": {
      "ko": "뮤지엄 산",
      "en": "Museum SAN",
      "ja": "ミュージアムSAN",
      "es": "Museo SAN",
      "zh": "原州 SAN 美术馆",
      "ru": "Музей SAN в Вонджу"
    }
  },
  {
    "id": "gw-cafe-01",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": true,
    "name": {
      "ko": "강릉 툇마루",
      "en": "Toenmaru Coffee",
      "ja": "江陵 トェンマル",
      "es": "Toenmaru Coffee",
      "zh": "江陵 檐廊黑芝麻咖啡",
      "ru": "Toenmaru Кофе Каннын"
    }
  },
  {
    "id": "gw-cafe-02",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": true,
    "name": {
      "ko": "강릉 갤러리밥스",
      "en": "Gallery Bobs",
      "ja": "江陵 ギャラリーボブス",
      "es": "Gallery Bobs",
      "zh": "江陵 Gallery Bobs 玉米咖啡",
      "ru": "Gallery Bobs Каннын"
    }
  },
  {
    "id": "gw-cafe-03",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": true,
    "name": {
      "ko": "강릉 테라로사 커피공장 본점",
      "en": "Terarosa Coffee Factory",
      "ja": "江陵 テラロサ コーヒー工場本店",
      "es": "Terarosa Coffee Factory",
      "zh": "江陵 Terarosa 咖啡工厂总店",
      "ru": "Кофейная фабрика Terarosa"
    }
  },
  {
    "id": "gw-cafe-04",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "강릉",
    "cityEn": "Gangneung",
    "isCafe": true,
    "name": {
      "ko": "강릉 보사노바 커피로스터스",
      "en": "Bossa Nova Coffee Roasters",
      "ja": "江陵 ボサノバ コーヒーロースターズ",
      "es": "Bossa Nova Coffee Roasters",
      "zh": "江陵 Bossa Nova 海景咖啡烘焙",
      "ru": "Bossa Nova Каннын"
    }
  },
  {
    "id": "gw-cafe-05",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "속초",
    "cityEn": "Sokcho",
    "isCafe": true,
    "name": {
      "ko": "속초 칠성조선소 살롱",
      "en": "Chilsung Boatyard Salon",
      "ja": "束草 七星造船所サロン",
      "es": "Chilsung Boatyard Salon",
      "zh": "束草 七星造船厂沙龙咖啡馆",
      "ru": "Верфь-кафе Чхильсон"
    }
  },
  {
    "id": "gw-cafe-06",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "속초",
    "cityEn": "Sokcho",
    "isCafe": true,
    "name": {
      "ko": "속초 바다정원",
      "en": "Bada Garden Ocean Cafe",
      "ja": "束草 パダジョンウォン（海の庭園）",
      "es": "Cafe Bada Garden",
      "zh": "束草 海之庭园海景面包咖啡",
      "ru": "Морской сад Bada Garden"
    }
  },
  {
    "id": "gw-cafe-07",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "춘천",
    "cityEn": "Chuncheon",
    "isCafe": true,
    "name": {
      "ko": "춘천 감자밭",
      "en": "Gamjabat Potato Bakery Cafe",
      "ja": "春川 カムジャバト（じゃがいも畑）",
      "es": "Gamjabat Chuncheon",
      "zh": "春川 烤土豆面包咖啡庄园",
      "ru": "Gamjabat Чхунчхон"
    }
  },
  {
    "id": "gw-cafe-08",
    "countryCode": "KR",
    "provinceCode": "GANGWON",
    "cityKo": "원주",
    "cityEn": "Wonju",
    "isCafe": true,
    "name": {
      "ko": "원주 스톤크릭",
      "en": "Stone Creek Cliff Cafe",
      "ja": "原州 ストーンクリーク",
      "es": "Stone Creek Wonju",
      "zh": "原州 Stone Creek 悬崖采石场咖啡",
      "ru": "Stone Creek Вонджу"
    }
  },
  {
    "id": "cn-001",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "논산",
    "cityEn": "Nonsan",
    "isCafe": false,
    "name": {
      "ko": "논산 선샤인랜드",
      "en": "Nonsan Sunshine Land",
      "ja": "論山 サンシャインランド",
      "es": "Sunshine Land de Nonsan",
      "zh": "论山阳光乐园",
      "ru": "Тематический парк Саншайн Лэнд"
    }
  },
  {
    "id": "cn-001b",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "논산",
    "cityEn": "Nonsan",
    "isCafe": false,
    "name": {
      "ko": "탑정호 출렁다리",
      "en": "Tapjeongho Suspension Bridge",
      "ja": "塔亭湖 吊り橋",
      "es": "Puente Colgante de Tapjeongho",
      "zh": "塔亭湖摇晃吊桥",
      "ru": "Подвесной мост Тапджонхо"
    }
  },
  {
    "id": "cn-001c",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "당진",
    "cityEn": "Dangjin",
    "isCafe": false,
    "name": {
      "ko": "삽교호관광지",
      "en": "Sapgyoho Tourist Area",
      "ja": "挿橋湖観光地",
      "es": "Área Turística de Sapgyoho",
      "zh": "插桥湖观光区",
      "ru": "Туристическая зона Сапкёхо"
    }
  },
  {
    "id": "cn-001d",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "당진",
    "cityEn": "Dangjin",
    "isCafe": false,
    "name": {
      "ko": "삽교호 놀이동산 대관람차",
      "en": "Sapgyoho Ferris Wheel",
      "ja": "挿橋湖遊園地 大観覧車",
      "es": "Noria de Sapgyoho",
      "zh": "插桥湖游乐园摩天轮",
      "ru": "Колесо обозрения Сапкёхо"
    }
  },
  {
    "id": "cn-002",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "서산",
    "cityEn": "Seosan",
    "isCafe": false,
    "name": {
      "ko": "서산 해미읍성",
      "en": "Haemieupseong Fortress",
      "ja": "瑞山 海美邑城",
      "es": "Fortaleza Haemieupseong",
      "zh": "瑞山海美邑城",
      "ru": "Крепость Хэмиыпсон"
    }
  },
  {
    "id": "cn-002b",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "서산",
    "cityEn": "Seosan",
    "isCafe": false,
    "name": {
      "ko": "서산 간월암",
      "en": "Ganworam Hermitage",
      "ja": "瑞山 看月庵",
      "es": "Ermita Ganworam",
      "zh": "瑞山看月庵",
      "ru": "Скит Канворам в Сосане"
    }
  },
  {
    "id": "cn-005",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "태안",
    "cityEn": "Taean",
    "isCafe": false,
    "name": {
      "ko": "꽃지해수욕장",
      "en": "Kkotji Beach",
      "ja": "泰安 コッチ海水浴場",
      "es": "Playa de Kkotji",
      "zh": "花地海水浴场",
      "ru": "Пляж Ккочжи"
    }
  },
  {
    "id": "cn-005b",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "태안",
    "cityEn": "Taean",
    "isCafe": false,
    "name": {
      "ko": "태안 신두리 해안사구",
      "en": "Sinduri Coastal Sand Dunes",
      "ja": "泰安 薪斗里 海岸砂丘",
      "es": "Dunas Costeras de Sinduri",
      "zh": "泰安薪斗里海岸沙丘",
      "ru": "Прибрежные дюны Синдури"
    }
  },
  {
    "id": "cn-005c",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "태안",
    "cityEn": "Taean",
    "isCafe": false,
    "name": {
      "ko": "천리포수목원",
      "en": "Chollipo Arboretum",
      "ja": "千里浦樹木園",
      "es": "Arboreto Chollipo",
      "zh": "千里浦树木园",
      "ru": "Дендрарий Чхоллипхо"
    }
  },
  {
    "id": "cn-004",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "보령",
    "cityEn": "Boryeong",
    "isCafe": false,
    "name": {
      "ko": "대천해수욕장",
      "en": "Daecheon Beach",
      "ja": "保寧 大川海水浴場",
      "es": "Playa de Daecheon",
      "zh": "大川海水浴场",
      "ru": "Пляж Тэчхон"
    }
  },
  {
    "id": "cn-004b",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "보령",
    "cityEn": "Boryeong",
    "isCafe": false,
    "name": {
      "ko": "죽도 상화원",
      "en": "Jukdo Sanghwawon Garden",
      "ja": "竹島 尚和園",
      "es": "Jardín Sanghwawon de Jukdo",
      "zh": "竹岛尚和园",
      "ru": "Сад Санхвавон на острове Чукдо"
    }
  },
  {
    "id": "cn-003",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "공주",
    "cityEn": "Gongju",
    "isCafe": false,
    "name": {
      "ko": "공주 공산성",
      "en": "Gongsanseong Fortress",
      "ja": "公州 公山城",
      "es": "Fortaleza Gongsanseong",
      "zh": "公州公山城",
      "ru": "Крепость Консансон"
    }
  },
  {
    "id": "cn-003b",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "공주",
    "cityEn": "Gongju",
    "isCafe": false,
    "name": {
      "ko": "공주 무령왕릉과 왕릉원",
      "en": "Royal Tombs of King Muryeong",
      "ja": "公州 武寧王陵と王陵園",
      "es": "Tumbas Reales del Rey Muryeong",
      "zh": "公州武宁王陵与王陵园",
      "ru": "Королевские гробницы Мурьёна"
    }
  },
  {
    "id": "cn-003c",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "공주",
    "cityEn": "Gongju",
    "isCafe": false,
    "name": {
      "ko": "공주한옥마을",
      "en": "Gongju Hanok Village",
      "ja": "公州韓屋村",
      "es": "Aldea Hanok de Gongju",
      "zh": "公州韩屋村",
      "ru": "Деревня ханок в Конджу"
    }
  },
  {
    "id": "cn-007",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "부여",
    "cityEn": "Buyeo",
    "isCafe": false,
    "name": {
      "ko": "부여 궁남지",
      "en": "Gungnamji Pond",
      "ja": "扶余 宮南池",
      "es": "Estanque Gungnamji",
      "zh": "扶余宫南池",
      "ru": "Пруд Куннамджи в Пуё"
    }
  },
  {
    "id": "cn-007b",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "부여",
    "cityEn": "Buyeo",
    "isCafe": false,
    "name": {
      "ko": "백제문화단지",
      "en": "Baekje Cultural Land",
      "ja": "百済文化団地",
      "es": "Complejo Cultural de Baekje",
      "zh": "百济文化园区",
      "ru": "Культурный комплекс Пэкче"
    }
  },
  {
    "id": "cn-008",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "예산",
    "cityEn": "Yesan",
    "isCafe": false,
    "name": {
      "ko": "예당호 출렁다리",
      "en": "Yedangho Suspension Bridge",
      "ja": "礼唐湖 吊り橋",
      "es": "Puente Colgante de Yedangho",
      "zh": "礼唐湖摇晃吊桥",
      "ru": "Подвесной мост Еданхо"
    }
  },
  {
    "id": "cn-008b",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "예산",
    "cityEn": "Yesan",
    "isCafe": false,
    "name": {
      "ko": "예산상설시장",
      "en": "Yesan Traditional Market",
      "ja": "礼山常設市場",
      "es": "Mercado Tradicional de Yesan",
      "zh": "礼山常设市场",
      "ru": "Рынок Есан"
    }
  },
  {
    "id": "cn-006",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "아산",
    "cityEn": "Asan",
    "isCafe": false,
    "name": {
      "ko": "아산 공세리성당",
      "en": "Gongseri Catholic Church",
      "ja": "牙山 貢税里聖堂",
      "es": "Iglesia Católica de Gongseri",
      "zh": "牙山贡税里圣堂",
      "ru": "Католическая церковь Консери"
    }
  },
  {
    "id": "cn-006c",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "아산",
    "cityEn": "Asan",
    "isCafe": false,
    "name": {
      "ko": "아산 지중해마을",
      "en": "Asan Mediterranean Village",
      "ja": "牙山 地中海村",
      "es": "Pueblo Mediterráneo de Asan",
      "zh": "牙山地中海村",
      "ru": "Средиземноморская деревня в Асане"
    }
  },
  {
    "id": "cn-006d",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "아산",
    "cityEn": "Asan",
    "isCafe": false,
    "name": {
      "ko": "신정호공원",
      "en": "Sinjeongho Lake Park",
      "ja": "新井湖公園",
      "es": "Parque del Lago Sinjeongho",
      "zh": "新井湖公园",
      "ru": "Озёрный парк Синджонхо"
    }
  },
  {
    "id": "cn-006b",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "천안",
    "cityEn": "Cheonan",
    "isCafe": false,
    "name": {
      "ko": "독립기념관",
      "en": "Independence Hall of Korea",
      "ja": "天安 独立記念館",
      "es": "Salón de la Independencia de Corea",
      "zh": "天安独立纪念馆",
      "ru": "Зал Независимости Кореи"
    }
  },
  {
    "id": "cn-cafe-01",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "공주",
    "cityEn": "Gongju",
    "isCafe": true,
    "name": {
      "ko": "공주 엔학고레",
      "en": "Enhakkore Lake View Cafe",
      "ja": "公州 エンハッコレ",
      "es": "Cafe Enhakkore Gongju",
      "zh": "公州 Enhakkore 水库森林咖啡",
      "ru": "Озёрное кафе Энхаккоре"
    }
  },
  {
    "id": "cn-cafe-02",
    "countryCode": "KR",
    "provinceCode": "CHUNGNAM",
    "cityKo": "태안",
    "cityEn": "Taean",
    "isCafe": true,
    "name": {
      "ko": "태안 트래블브레이크커피",
      "en": "Travel Break Coffee",
      "ja": "泰安 トラベルブレイクコーヒー",
      "es": "Travel Break Coffee Taean",
      "zh": "泰安 Travel Break 松林度假咖啡",
      "ru": "Travel Break Coffee Тхэан"
    }
  },
  {
    "id": "cb-001",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "단양",
    "cityEn": "Danyang",
    "isCafe": false,
    "name": {
      "ko": "단양 도담삼봉",
      "en": "Dodamsambong Peaks",
      "ja": "丹陽 島潭三峰",
      "es": "Picos Dodamsambong",
      "zh": "丹阳岛潭三峰",
      "ru": "Три пика Тодамсамбон"
    }
  },
  {
    "id": "cb-001b",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "단양",
    "cityEn": "Danyang",
    "isCafe": false,
    "name": {
      "ko": "만천하스카이워크",
      "en": "Mancheonha Skywalk",
      "ja": "万天下スカイウォーク",
      "es": "Pasarela Mancheonha Skywalk",
      "zh": "万天下天空步道",
      "ru": "Смотровая тропа Манчхонха"
    }
  },
  {
    "id": "cb-001c",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "단양",
    "cityEn": "Danyang",
    "isCafe": false,
    "name": {
      "ko": "단양강 잔도",
      "en": "Danyanggang Jando Trail",
      "ja": "丹陽江 桟道",
      "es": "Sendero de Acantilado Danyanggang",
      "zh": "丹阳江绝壁栈道",
      "ru": "Тропа Чандо над рекой Танян"
    }
  },
  {
    "id": "cb-001d",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "단양",
    "cityEn": "Danyang",
    "isCafe": false,
    "name": {
      "ko": "단양 고수동굴",
      "en": "Gosu Cave",
      "ja": "丹陽 古藪洞窟",
      "es": "Cueva Gosu",
      "zh": "丹阳古薮洞窟",
      "ru": "Пещера Косу в Таняне"
    }
  },
  {
    "id": "cb-002",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "제천",
    "cityEn": "Jecheon",
    "isCafe": false,
    "name": {
      "ko": "청풍호반 케이블카",
      "en": "Cheongpung Lake Cable Car",
      "ja": "清風湖畔ケーブルカー",
      "es": "Teleférico del Lago Cheongpung",
      "zh": "清风湖畔缆车",
      "ru": "Канатная дорога озера Чхонпхун"
    }
  },
  {
    "id": "cb-002b",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "충주",
    "cityEn": "Chungju",
    "isCafe": false,
    "name": {
      "ko": "충주 활옥동굴",
      "en": "Hwalok Cave",
      "ja": "忠州 滑玉洞窟",
      "es": "Cueva Hwalok",
      "zh": "忠州滑玉洞窟",
      "ru": "Пещера Хварок в Чхунджу"
    }
  },
  {
    "id": "cb-003",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "청주",
    "cityEn": "Cheongju",
    "isCafe": false,
    "name": {
      "ko": "청주 수암골",
      "en": "Suamgol Mural Village",
      "ja": "清州 寿岩谷 壁画村",
      "es": "Aldea de Murales Suamgol",
      "zh": "清州寿岩谷壁画村",
      "ru": "Деревня муралов Суамголь"
    }
  },
  {
    "id": "cb-003b",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "청주",
    "cityEn": "Cheongju",
    "isCafe": false,
    "name": {
      "ko": "상당산성",
      "en": "Sangdangsanseong Fortress",
      "ja": "上党山城",
      "es": "Fortaleza Sangdangsanseong",
      "zh": "清州上党山城",
      "ru": "Горная крепость Сандансансон"
    }
  },
  {
    "id": "cb-004",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "청주",
    "cityEn": "Cheongju",
    "isCafe": false,
    "name": {
      "ko": "청남대",
      "en": "Cheongnamdae Presidential Villa",
      "ja": "青南台",
      "es": "Residencia Presidencial Cheongnamdae",
      "zh": "青南台",
      "ru": "Президентская резиденция Чхоннамдэ"
    }
  },
  {
    "id": "cb-cafe-01",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "단양",
    "cityEn": "Danyang",
    "isCafe": true,
    "name": {
      "ko": "단양 카페 산",
      "en": "Cafe Sann Danyang",
      "ja": "丹陽 カフェ・サン",
      "es": "Cafe Sann Danyang",
      "zh": "丹阳 Cafe Sann 山顶云海咖啡",
      "ru": "Cafe Sann Танъян"
    }
  },
  {
    "id": "cb-cafe-02",
    "countryCode": "KR",
    "provinceCode": "CHUNGBUK",
    "cityKo": "청주",
    "cityEn": "Cheongju",
    "isCafe": true,
    "name": {
      "ko": "청주 트리브링",
      "en": "Treebring Botanical Cafe",
      "ja": "清州 ツリーブリング",
      "es": "Cafe Treebring Cheongju",
      "zh": "清州 Treebring 阳光植物咖啡",
      "ru": "Treebring Чхонджу"
    }
  },
  {
    "id": "dj-001",
    "countryCode": "KR",
    "provinceCode": "DAEJEON",
    "cityKo": "대전",
    "cityEn": "Daejeon",
    "isCafe": false,
    "name": {
      "ko": "성심당 본점",
      "en": "Sungsimdang Bakery (Main)",
      "ja": "聖心堂 本店",
      "es": "Panadería Sungsimdang",
      "zh": "圣心堂总店",
      "ru": "Легендарная пекарня Сонсимдан"
    }
  },
  {
    "id": "dj-002",
    "countryCode": "KR",
    "provinceCode": "DAEJEON",
    "cityKo": "대전",
    "cityEn": "Daejeon",
    "isCafe": false,
    "name": {
      "ko": "한밭수목원",
      "en": "Hanbat Arboretum",
      "ja": "ハンバッ樹木園",
      "es": "Arboreto Hanbat",
      "zh": "大田韩밭树木园",
      "ru": "Дендрарий Ханбат"
    }
  },
  {
    "id": "dj-003",
    "countryCode": "KR",
    "provinceCode": "DAEJEON",
    "cityKo": "대전",
    "cityEn": "Daejeon",
    "isCafe": false,
    "name": {
      "ko": "엑스포과학공원 한빛탑",
      "en": "Expo Science Park & Hanbit Tower",
      "ja": "エキスポ科学公園 ハンビッ塔",
      "es": "Parque Expo y Torre Hanbit",
      "zh": "世博科学公园韩光塔",
      "ru": "Экспо-парк и башня Ханбит"
    }
  },
  {
    "id": "dj-004",
    "countryCode": "KR",
    "provinceCode": "DAEJEON",
    "cityKo": "대전",
    "cityEn": "Daejeon",
    "isCafe": false,
    "name": {
      "ko": "장태산 자연휴양림",
      "en": "Jangtaesan Natural Recreation Forest",
      "ja": "長泰山 自然休養林",
      "es": "Bosque Recreativo Jangtaesan",
      "zh": "长泰山自然休养林",
      "ru": "Заповедный лес Чантхэсан"
    }
  },
  {
    "id": "dj-cafe-01",
    "countryCode": "KR",
    "provinceCode": "DAEJEON",
    "cityKo": "대전",
    "cityEn": "Daejeon",
    "isCafe": true,
    "name": {
      "ko": "대전 성심당 케익부띠끄",
      "en": "Sungsimdang Cake Boutique",
      "ja": "大田 聖心堂ケーキブティック",
      "es": "Sungsimdang Cake Boutique",
      "zh": "大田 圣心堂蛋糕精品店",
      "ru": "Кондитерская Сонсимдан"
    }
  },
  {
    "id": "dj-cafe-02",
    "countryCode": "KR",
    "provinceCode": "DAEJEON",
    "cityKo": "대전",
    "cityEn": "Daejeon",
    "isCafe": true,
    "name": {
      "ko": "대전 에이트",
      "en": "Cafe AITT Daejeon",
      "ja": "大田 カフェ エイト（AITT）",
      "es": "Cafe AITT Daejeon",
      "zh": "大田 AITT 河景露台咖啡",
      "ru": "Cafe AITT Тэджон"
    }
  },
  {
    "id": "sj-001",
    "countryCode": "KR",
    "provinceCode": "SEJONG",
    "cityKo": "세종",
    "cityEn": "Sejong",
    "isCafe": false,
    "name": {
      "ko": "국립세종수목원",
      "en": "Sejong National Arboretum",
      "ja": "国立世宗樹木園",
      "es": "Arboreto Nacional de Sejong",
      "zh": "国立世宗树木园",
      "ru": "Национальный дендрарий Седжон"
    }
  },
  {
    "id": "sj-002b",
    "countryCode": "KR",
    "provinceCode": "SEJONG",
    "cityKo": "세종",
    "cityEn": "Sejong",
    "isCafe": false,
    "name": {
      "ko": "이응다리 금강보행교",
      "en": "Ieung Bridge (Geumgang Pedestrian Bridge)",
      "ja": "イウン橋 (錦江歩行橋)",
      "es": "Puente Peatonal Ieung",
      "zh": "世宗李应桥 (锦江步行桥)",
      "ru": "Круглый мост Иын"
    }
  },
  {
    "id": "sj-002",
    "countryCode": "KR",
    "provinceCode": "SEJONG",
    "cityKo": "세종",
    "cityEn": "Sejong",
    "isCafe": false,
    "name": {
      "ko": "세종호수공원",
      "en": "Sejong Lake Park",
      "ja": "世宗湖公園",
      "es": "Parque del Lago Sejong",
      "zh": "世宗湖水公园",
      "ru": "Озёрный парк Седжон"
    }
  },
  {
    "id": "sj-004",
    "countryCode": "KR",
    "provinceCode": "SEJONG",
    "cityKo": "세종",
    "cityEn": "Sejong",
    "isCafe": false,
    "name": {
      "ko": "베어트리파크",
      "en": "Bear Tree Park",
      "ja": "ベアツリーパーク",
      "es": "Parque Bear Tree",
      "zh": "熊树园 (Bear Tree Park)",
      "ru": "Парк Bear Tree в Седжоне"
    }
  },
  {
    "id": "sj-003",
    "countryCode": "KR",
    "provinceCode": "SEJONG",
    "cityKo": "세종",
    "cityEn": "Sejong",
    "isCafe": false,
    "name": {
      "ko": "대통령기록관",
      "en": "Presidential Archives",
      "ja": "大統領記録館",
      "es": "Archivos Presidenciales de Corea",
      "zh": "韩国总统记录馆",
      "ru": "Президентский архив"
    }
  },
  {
    "id": "sj-cafe-01",
    "countryCode": "KR",
    "provinceCode": "SEJONG",
    "cityKo": "세종",
    "cityEn": "Sejong",
    "isCafe": true,
    "name": {
      "ko": "세종 에브리선데이커피",
      "en": "Every Sunday Coffee",
      "ja": "世宗 エブリサンデーコーヒー",
      "es": "Every Sunday Coffee Sejong",
      "zh": "世宗 Every Sunday 花园咖啡",
      "ru": "Every Sunday Coffee Седжон"
    }
  },
  {
    "id": "bs-001",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "해운대",
    "cityEn": "Haeundae",
    "isCafe": false,
    "name": {
      "ko": "해운대 해수욕장",
      "en": "Haeundae Beach",
      "ja": "海雲台海水浴場",
      "es": "Playa de Haeundae",
      "zh": "海云台海水浴场",
      "ru": "Пляж Хэундэ"
    }
  },
  {
    "id": "bs-001b",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "해운대",
    "cityEn": "Haeundae",
    "isCafe": false,
    "name": {
      "ko": "해운대 블루라인파크 스카이캡슐",
      "en": "Haeundae Blueline Park Sky Capsule",
      "ja": "海雲台ブルーラインパーク スカイカプセル",
      "es": "Cápsula Aérea Blueline Park Haeundae",
      "zh": "海云台蓝线公园天空胶囊小火车",
      "ru": "Капсульный поезд Haeundae Blueline"
    }
  },
  {
    "id": "bs-001c",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "해운대",
    "cityEn": "Haeundae",
    "isCafe": false,
    "name": {
      "ko": "부산 엑스더스카이",
      "en": "BUSAN X the SKY",
      "ja": "釜山エックス・ザ・スカイ",
      "es": "Mirador BUSAN X the SKY",
      "zh": "釜山 X the SKY 观景台",
      "ru": "Смотровая площадка BUSAN X the SKY"
    }
  },
  {
    "id": "bs-002",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "광안리",
    "cityEn": "Gwangalli",
    "isCafe": false,
    "name": {
      "ko": "광안리 해수욕장",
      "en": "Gwangalli Beach",
      "ja": "広安里海水浴場",
      "es": "Playa de Gwangalli",
      "zh": "广安里海水浴场",
      "ru": "Пляж Кваналли"
    }
  },
  {
    "id": "bs-002b",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "서면",
    "cityEn": "Seomyeon",
    "isCafe": true,
    "name": {
      "ko": "전포동 카페거리",
      "en": "Jeonpo Cafe Street",
      "ja": "田浦カフェ通り",
      "es": "Calle de Cafés Jeonpo",
      "zh": "田浦咖啡街",
      "ru": "Улица кафе Чонпхо"
    }
  },
  {
    "id": "bs-003",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "기장",
    "cityEn": "Gijang",
    "isCafe": false,
    "name": {
      "ko": "해동용궁사",
      "en": "Haedong Yonggungsa Temple",
      "ja": "海東龍宮寺",
      "es": "Templo Haedong Yonggungsa",
      "zh": "海东龙宫寺",
      "ru": "Храм Хэдон Ёнгунса"
    }
  },
  {
    "id": "bs-003b",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "기장",
    "cityEn": "Gijang",
    "isCafe": false,
    "name": {
      "ko": "스카이라인 루지 부산",
      "en": "Skyline Luge Busan",
      "ja": "スカイライン・リュージュ釜山",
      "es": "Skyline Luge Busan",
      "zh": "釜山天际线斜坡滑车",
      "ru": "Трасса Skyline Luge Пусан"
    }
  },
  {
    "id": "bs-004",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "사하",
    "cityEn": "Saha",
    "isCafe": false,
    "name": {
      "ko": "감천문화마을",
      "en": "Gamcheon Culture Village",
      "ja": "甘川文化村",
      "es": "Aldea Cultural de Gamcheon",
      "zh": "甘川文化村",
      "ru": "Культурная деревня Камчхон"
    }
  },
  {
    "id": "bs-004b",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "영도",
    "cityEn": "Yeongdo",
    "isCafe": false,
    "name": {
      "ko": "흰여울문화마을",
      "en": "Huinnyeoul Culture Village",
      "ja": "ヒンヨウル文化村",
      "es": "Aldea Cultural Huinnyeoul",
      "zh": "白浅滩文化村",
      "ru": "Культурная деревня Хиннёуль"
    }
  },
  {
    "id": "bs-005",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "서구",
    "cityEn": "Seo-gu",
    "isCafe": false,
    "name": {
      "ko": "송도해상케이블카",
      "en": "Songdo Marine Cable Car",
      "ja": "松島海上ケーブルカー",
      "es": "Teleférico Marino de Songdo",
      "zh": "松岛海上缆车",
      "ru": "Морская канатная дорога Сондо"
    }
  },
  {
    "id": "bs-006",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "중구",
    "cityEn": "Jung-gu",
    "isCafe": false,
    "name": {
      "ko": "자갈치시장",
      "en": "Jagalchi Fish Market",
      "ja": "チャガルチ市場",
      "es": "Mercado de Pescado Jagalchi",
      "zh": "札嘎其海鲜市场",
      "ru": "Рыбный рынок Чагальчхи"
    }
  },
  {
    "id": "bs-006b",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "남포동",
    "cityEn": "Nampo-dong",
    "isCafe": false,
    "name": {
      "ko": "BIFF 광장",
      "en": "BIFF Square",
      "ja": "BIFF広場",
      "es": "Plaza BIFF",
      "zh": "釜山 BIFF 广场",
      "ru": "Площадь BIFF в Пусане"
    }
  },
  {
    "id": "bs-007",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "영도",
    "cityEn": "Yeongdo",
    "isCafe": false,
    "name": {
      "ko": "태종대 유원지",
      "en": "Taejongdae Resort Park",
      "ja": "太宗台遊園地",
      "es": "Parque Natural Taejongdae",
      "zh": "太宗台游园地",
      "ru": "Природный парк Тхэджондэ"
    }
  },
  {
    "id": "bs-cafe-01",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "기장",
    "cityEn": "Gijang",
    "isCafe": true,
    "name": {
      "ko": "기장 웨이브온 커피",
      "en": "Waveon Coffee",
      "ja": "機張 ウェイブオンコーヒー",
      "es": "Waveon Coffee Gijang",
      "zh": "机张 Waveon Coffee 悬崖海景咖啡",
      "ru": "Waveon Coffee Киджан"
    }
  },
  {
    "id": "bs-cafe-02",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "영도",
    "cityEn": "Yeongdo",
    "isCafe": true,
    "name": {
      "ko": "영도 피아크",
      "en": "P.ARK Yeongdo Cafe",
      "ja": "影島 ピアーク（P.ARK）",
      "es": "P.ARK Yeongdo Cafe",
      "zh": "影岛 P.ARK 船厂海景咖啡",
      "ru": "P.ARK Ёндо Пусан"
    }
  },
  {
    "id": "bs-cafe-03",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "동래",
    "cityEn": "Dongnae",
    "isCafe": true,
    "name": {
      "ko": "부산 모모스커피 본점",
      "en": "Momos Coffee Flagship",
      "ja": "釜山 モモスコーヒー本店",
      "es": "Momos Coffee Busan",
      "zh": "釜山 Momos Coffee 世界冠军总店",
      "ru": "Momos Coffee Пусан"
    }
  },
  {
    "id": "bs-cafe-04",
    "countryCode": "KR",
    "provinceCode": "BUSAN",
    "cityKo": "전포",
    "cityEn": "Jeonpo",
    "isCafe": true,
    "name": {
      "ko": "전포 린그리메",
      "en": "Ringrime Cafe Jeonpo",
      "ja": "田浦 リングリメ",
      "es": "Ringrime Cafe Jeonpo",
      "zh": "田浦 Ringrime 复古甜品咖啡",
      "ru": "Ringrime Чонпхо"
    }
  },
  {
    "id": "dg-001",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": false,
    "name": {
      "ko": "김광석다시그리기길",
      "en": "Kim Kwang-seok Street",
      "ja": "キム・グァンソク通り",
      "es": "Calle Kim Kwang-seok",
      "zh": "金光石怀旧街",
      "ru": "Улица Ким Гван Сока"
    }
  },
  {
    "id": "dg-002b",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": false,
    "name": {
      "ko": "동성로",
      "en": "Dongseongno Street",
      "ja": "東城路",
      "es": "Calle Dongseongno",
      "zh": "大邱东城路",
      "ru": "Улица Тонсонни в Тэгу"
    }
  },
  {
    "id": "dg-001b",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": false,
    "name": {
      "ko": "대구 근대문화골목",
      "en": "Daegu Modern Culture Alley",
      "ja": "大邱 近代文化路地",
      "es": "Callejón de Cultura Moderna de Daegu",
      "zh": "大邱近代文化胡同",
      "ru": "Исторические переулки Тэгу"
    }
  },
  {
    "id": "dg-002",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": false,
    "name": {
      "ko": "서문시장 야시장",
      "en": "Seomun Night Market",
      "ja": "西門市場 ナイトマーケット",
      "es": "Mercado Nocturno Seomun",
      "zh": "西门市场夜市",
      "ru": "Ночной рынок Сомун"
    }
  },
  {
    "id": "dg-003",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": false,
    "name": {
      "ko": "이월드",
      "en": "E-World Daegu",
      "ja": "大邱 Eワールド",
      "es": "Parque Temático E-World",
      "zh": "大邱 E-World 乐园",
      "ru": "Парк развлечений E-World"
    }
  },
  {
    "id": "dg-003b",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": false,
    "name": {
      "ko": "대구 83타워",
      "en": "Daegu 83 Tower",
      "ja": "大邱 83タワー",
      "es": "Torre 83 de Daegu",
      "zh": "大邱 83 塔",
      "ru": "Башня 83 в Тэгу"
    }
  },
  {
    "id": "dg-004",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": false,
    "name": {
      "ko": "수성못",
      "en": "Suseongmot Lake",
      "ja": "寿城池",
      "es": "Lago Suseongmot",
      "zh": "大邱寿城池",
      "ru": "Озеро Сусонмот"
    }
  },
  {
    "id": "dg-004b",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": false,
    "name": {
      "ko": "앞산전망대",
      "en": "Apsan Observatory",
      "ja": "前山展望台",
      "es": "Mirador de Apsan",
      "zh": "前山展望台",
      "ru": "Смотровая площадка Апсан"
    }
  },
  {
    "id": "dg-005",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "군위",
    "cityEn": "Gunwi",
    "isCafe": false,
    "name": {
      "ko": "군위 사유원",
      "en": "Sayuwon Arboretum",
      "ja": "軍威 思惟園",
      "es": "Arboreto Sayuwon",
      "zh": "军威思惟园",
      "ru": "Сад архитектуры Саювон"
    }
  },
  {
    "id": "dg-cafe-01",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "대구",
    "cityEn": "Daegu",
    "isCafe": true,
    "name": {
      "ko": "대구 인스퍼레이션디",
      "en": "Inspiration D Cafe",
      "ja": "大邱 インスピレーションD",
      "es": "Inspiration D Daegu",
      "zh": "大邱 Inspiration D 工业美学咖啡",
      "ru": "Inspiration D Тэгу"
    }
  },
  {
    "id": "dg-cafe-02",
    "countryCode": "KR",
    "provinceCode": "DAEGU",
    "cityKo": "군위",
    "cityEn": "Gunwi",
    "isCafe": true,
    "name": {
      "ko": "군위 사유원 명정카페",
      "en": "Sayuwon Myeongjeong Cafe",
      "ja": "軍威 思惟園 明庭カフェ",
      "es": "Cafe Myeongjeong Sayuwon",
      "zh": "军威 思惟园明庭景观咖啡馆",
      "ru": "Кафе Мёнджон в Саювоне"
    }
  },
  {
    "id": "us-001",
    "countryCode": "KR",
    "provinceCode": "ULSAN",
    "cityKo": "울산",
    "cityEn": "Ulsan",
    "isCafe": false,
    "name": {
      "ko": "대왕암공원",
      "en": "Daewangam Park",
      "ja": "大王岩公園",
      "es": "Parque Daewangam",
      "zh": "蔚山大王岩公园",
      "ru": "Парк Тэванам в Ульсане"
    }
  },
  {
    "id": "us-001b",
    "countryCode": "KR",
    "provinceCode": "ULSAN",
    "cityKo": "울산",
    "cityEn": "Ulsan",
    "isCafe": false,
    "name": {
      "ko": "대왕암공원 출렁다리",
      "en": "Daewangam Suspension Bridge",
      "ja": "大王岩公園 吊り橋",
      "es": "Puente Colgante de Daewangam",
      "zh": "大王岩公园吊桥",
      "ru": "Подвесной мост Тэванам"
    }
  },
  {
    "id": "us-002",
    "countryCode": "KR",
    "provinceCode": "ULSAN",
    "cityKo": "울산",
    "cityEn": "Ulsan",
    "isCafe": false,
    "name": {
      "ko": "간절곶",
      "en": "Ganjeolgot Cape",
      "ja": "艮絶串",
      "es": "Cabo Ganjeolgot",
      "zh": "艮绝串",
      "ru": "Мыс Канджольгот"
    }
  },
  {
    "id": "us-003",
    "countryCode": "KR",
    "provinceCode": "ULSAN",
    "cityKo": "울산",
    "cityEn": "Ulsan",
    "isCafe": false,
    "name": {
      "ko": "태화강 국가정원 십리대숲",
      "en": "Taehwagang National Garden",
      "ja": "太和江国家庭園 十里竹林",
      "es": "Jardín Nacional Taehwagang",
      "zh": "太和江国家园林十里竹林",
      "ru": "Национальный сад Тхэхваган"
    }
  },
  {
    "id": "us-004",
    "countryCode": "KR",
    "provinceCode": "ULSAN",
    "cityKo": "울산",
    "cityEn": "Ulsan",
    "isCafe": false,
    "name": {
      "ko": "장생포 고래문화마을",
      "en": "Jangsaengpo Whale Culture Village",
      "ja": "長生浦クジラ文化村",
      "es": "Aldea Cultural Ballenera Jangsaengpo",
      "zh": "长生浦鲸鱼文化村",
      "ru": "Культурная деревня китов Чансэнпхо"
    }
  },
  {
    "id": "us-005",
    "countryCode": "KR",
    "provinceCode": "ULSAN",
    "cityKo": "울주",
    "cityEn": "Ulju",
    "isCafe": false,
    "name": {
      "ko": "영남알프스 간월재",
      "en": "Yeongnam Alps Ganwoljae Ridge",
      "ja": "嶺南アルプス 肝月嶺",
      "es": "Paso de Montaña Ganwoljae",
      "zh": "岭南阿尔卑斯肝月岭",
      "ru": "Перевал Канвольчжэ в горах Ённам"
    }
  },
  {
    "id": "us-cafe-01",
    "countryCode": "KR",
    "provinceCode": "ULSAN",
    "cityKo": "울주",
    "cityEn": "Ulju",
    "isCafe": true,
    "name": {
      "ko": "울산 그릿비 서생점",
      "en": "Greetvi Seosaeng",
      "ja": "蔚山 グリットビー 西生店",
      "es": "Greetvi Seosaeng Ulsan",
      "zh": "蔚山 Greetvi 西生海景咖啡",
      "ru": "Greetvi Сосэн Ульсан"
    }
  },
  {
    "id": "gb-001",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "대릉원",
      "en": "Daereungwon Tomb Complex",
      "ja": "慶州 大陵苑",
      "es": "Complejo de Tumbas Daereungwon",
      "zh": "庆州大陵苑",
      "ru": "Королевские курганы Тэрынвон"
    }
  },
  {
    "id": "gb-001b",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "첨성대",
      "en": "Cheomseongdae Observatory",
      "ja": "慶州 瞻星台",
      "es": "Observatorio Cheomseongdae",
      "zh": "庆州瞻星台",
      "ru": "Обсерватория Чхомсондэ"
    }
  },
  {
    "id": "gb-001c",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "동궁과 월지",
      "en": "Donggung Palace & Wolji Pond",
      "ja": "慶州 東宮と月池",
      "es": "Palacio Donggung y Estanque Wolji",
      "zh": "庆州东宫与月池",
      "ru": "Дворец Тонгун и пруд Вольджи"
    }
  },
  {
    "id": "gb-001d",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "월정교",
      "en": "Woljeonggyo Bridge",
      "ja": "慶州 月精橋",
      "es": "Puente Woljeonggyo",
      "zh": "庆州月精桥",
      "ru": "Деревянный мост Вольджонгё"
    }
  },
  {
    "id": "gb-003",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "황리단길",
      "en": "Hwangnidan-gil",
      "ja": "慶州 皇理団キル",
      "es": "Calle Hwangnidan-gil",
      "zh": "庆州皇理团路",
      "ru": "Улица Хваннидан-гиль"
    }
  },
  {
    "id": "gb-002",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "불국사",
      "en": "Bulguksa Temple",
      "ja": "慶州 仏国寺",
      "es": "Templo Bulguksa",
      "zh": "庆州佛国寺",
      "ru": "Храм Пульгукса"
    }
  },
  {
    "id": "gb-002b",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "석굴암",
      "en": "Seokguram Grotto",
      "ja": "慶州 石窟庵",
      "es": "Gruta de Seokguram",
      "zh": "庆州石窟庵",
      "ru": "Грот Соккурам"
    }
  },
  {
    "id": "gb-003b",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "경주 양동마을",
      "en": "Gyeongju Yangdong Village",
      "ja": "慶州 良洞村",
      "es": "Aldea Histórica de Yangdong",
      "zh": "庆州良洞村",
      "ru": "Историческая деревня Яндон"
    }
  },
  {
    "id": "gb-003c",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": false,
    "name": {
      "ko": "경주월드",
      "en": "Gyeongju World",
      "ja": "慶州ワールド",
      "es": "Parque Temático Gyeongju World",
      "zh": "庆州世界游乐园",
      "ru": "Парк аттракционов Кёнджу Ворлд"
    }
  },
  {
    "id": "gb-005",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "포항",
    "cityEn": "Pohang",
    "isCafe": false,
    "name": {
      "ko": "포항 스페이스워크",
      "en": "Pohang Space Walk",
      "ja": "浦項 スペースウォーク",
      "es": "Space Walk de Pohang",
      "zh": "浦项云霄漫步 (Space Walk)",
      "ru": "Инсталляция Space Walk в Пхохане"
    }
  },
  {
    "id": "gb-005b",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "포항",
    "cityEn": "Pohang",
    "isCafe": false,
    "name": {
      "ko": "영일대해수욕장",
      "en": "Yeongildae Beach",
      "ja": "迎日台海水浴場",
      "es": "Playa de Yeongildae",
      "zh": "迎日台海水浴场",
      "ru": "Пляж Ёнъильдэ"
    }
  },
  {
    "id": "gb-006",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "포항",
    "cityEn": "Pohang",
    "isCafe": false,
    "name": {
      "ko": "포항 호미곶 해맞이광장",
      "en": "Homigot Sunrise Plaza",
      "ja": "浦項 虎尾串 日の出広場",
      "es": "Plaza del Amanecer Homigot",
      "zh": "浦项虎尾串迎日广场",
      "ru": "Мыс Хомигот (площадь рассвета)"
    }
  },
  {
    "id": "gb-006b",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "포항",
    "cityEn": "Pohang",
    "isCafe": false,
    "name": {
      "ko": "구룡포 일본인가옥거리",
      "en": "Guryongpo Modern History Street",
      "ja": "九龍浦 近代歴史文化通り",
      "es": "Calle Histórica de Guryongpo",
      "zh": "九龙浦近代历史文化街",
      "ru": "Историческая улица Курёнпхо"
    }
  },
  {
    "id": "gb-004",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "안동",
    "cityEn": "Andong",
    "isCafe": false,
    "name": {
      "ko": "안동 하회마을",
      "en": "Andong Hahoe Folk Village",
      "ja": "安東 河回村",
      "es": "Aldea Folclórica Hahoe de Andong",
      "zh": "安东河回村",
      "ru": "Деревня Хахве в Андоне"
    }
  },
  {
    "id": "gb-004b",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "안동",
    "cityEn": "Andong",
    "isCafe": false,
    "name": {
      "ko": "안동 월영교",
      "en": "Wolyeonggyo Bridge",
      "ja": "安東 月映橋",
      "es": "Puente Wolyeonggyo",
      "zh": "安东月映桥",
      "ru": "Мост Вольёнгё в Андоне"
    }
  },
  {
    "id": "gb-007",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "문경",
    "cityEn": "Mungyeong",
    "isCafe": false,
    "name": {
      "ko": "문경새재 도립공원",
      "en": "Mungyeong Saejae Provincial Park",
      "ja": "聞慶鳥嶺 道立公園",
      "es": "Parque Provincial Mungyeong Saejae",
      "zh": "闻庆鸟岭道立公园",
      "ru": "Природный парк Мунгён Сэджэ"
    }
  },
  {
    "id": "gb-007d",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "청송",
    "cityEn": "Cheongsong",
    "isCafe": false,
    "name": {
      "ko": "청송 주산지",
      "en": "Jusanji Pond",
      "ja": "青松 注山池",
      "es": "Estanque Jusanji",
      "zh": "青松注山池",
      "ru": "Пруд Чусанджи в Чхонсоне"
    }
  },
  {
    "id": "gb-007e",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "청송",
    "cityEn": "Cheongsong",
    "isCafe": false,
    "name": {
      "ko": "주왕산 국립공원",
      "en": "Juwangsan National Park",
      "ja": "周王山国立公園",
      "es": "Parque Nacional Juwangsan",
      "zh": "周王山国立公园",
      "ru": "Национальный парк Чувансан"
    }
  },
  {
    "id": "gb-007b",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "울릉",
    "cityEn": "Ulleung",
    "isCafe": false,
    "name": {
      "ko": "울릉도",
      "en": "Ulleungdo Island",
      "ja": "鬱陵島",
      "es": "Isla de Ulleungdo",
      "zh": "郁陵岛",
      "ru": "Остров Уллындо"
    }
  },
  {
    "id": "gb-007c",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "독도",
    "cityEn": "Dokdo",
    "isCafe": false,
    "name": {
      "ko": "독도",
      "en": "Dokdo",
      "ja": "独島（トクト）",
      "es": "Dokdo",
      "zh": "独岛",
      "ru": "Токто"
    }
  },
  {
    "id": "gb-cafe-01",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": true,
    "name": {
      "ko": "경주 올리브",
      "en": "Cafe Olive Gyeongju",
      "ja": "慶州 カフェ・オリーブ",
      "es": "Cafe Olive Gyeongju",
      "zh": "庆州 Olive 韩屋庭院咖啡",
      "ru": "Cafe Olive Кёнджу"
    }
  },
  {
    "id": "gb-cafe-02",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": true,
    "name": {
      "ko": "경주 스컹크웍스",
      "en": "Skunkworks Gyeongju",
      "ja": "慶州 スカンクワークス",
      "es": "Skunkworks Gyeongju",
      "zh": "庆州 Skunkworks 韩屋烘焙咖啡",
      "ru": "Skunkworks Кёнджу"
    }
  },
  {
    "id": "gb-cafe-03",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "경주",
    "cityEn": "Gyeongju",
    "isCafe": true,
    "name": {
      "ko": "경주 황남주택",
      "en": "Hwangnam House",
      "ja": "慶州 皇南住宅（ファンナムジュテク）",
      "es": "Hwangnam House Gyeongju",
      "zh": "庆州 皇南住宅韩屋茶咖",
      "ru": "Hwangnam House Кёнджу"
    }
  },
  {
    "id": "gb-cafe-04",
    "countryCode": "KR",
    "provinceCode": "GYEONGBUK",
    "cityKo": "안동",
    "cityEn": "Andong",
    "isCafe": true,
    "name": {
      "ko": "안동 월영당",
      "en": "Wolyeongdang Hanok Cafe",
      "ja": "安東 月映堂（ウォリョンダン）",
      "es": "Cafe Wolyeongdang Andong",
      "zh": "安东 月映堂韩屋咖啡",
      "ru": "Кафе Ворёндан в Андоне"
    }
  },
  {
    "id": "gn-001",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "통영",
    "cityEn": "Tongyeong",
    "isCafe": false,
    "name": {
      "ko": "통영 동피랑 벽화마을",
      "en": "Dongpirang Mural Village",
      "ja": "統営 東崖壁画村",
      "es": "Aldea de Murales Dongpirang",
      "zh": "统营东悬崖壁画村",
      "ru": "Деревня муралов Тонпхиран"
    }
  },
  {
    "id": "gn-001b",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "통영",
    "cityEn": "Tongyeong",
    "isCafe": false,
    "name": {
      "ko": "스카이라인 루지 통영",
      "en": "Skyline Luge Tongyeong",
      "ja": "スカイライン・リュージュ統営",
      "es": "Skyline Luge Tongyeong",
      "zh": "统营天际线斜坡滑车",
      "ru": "Трасса Skyline Luge в Тхонъёне"
    }
  },
  {
    "id": "gn-001c",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "통영",
    "cityEn": "Tongyeong",
    "isCafe": false,
    "name": {
      "ko": "통영 디피랑",
      "en": "Tongyeong Dpirang",
      "ja": "統営 ディピラン",
      "es": "Parque Nocturno Dpirang",
      "zh": "统营 Dpirang 夜间灯光主题公园",
      "ru": "Ночной парк света Dpirang"
    }
  },
  {
    "id": "gn-001d",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "통영",
    "cityEn": "Tongyeong",
    "isCafe": false,
    "name": {
      "ko": "통영중앙시장",
      "en": "Tongyeong Jungang Market",
      "ja": "統営中央市場",
      "es": "Mercado Central de Tongyeong",
      "zh": "统营中央市场",
      "ru": "Центральный рынок Тхонъёна"
    }
  },
  {
    "id": "gn-002",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "거제",
    "cityEn": "Geoje",
    "isCafe": false,
    "name": {
      "ko": "거제 바람의 언덕",
      "en": "Windy Hill (Geoje)",
      "ja": "巨済 風の丘",
      "es": "Colina del Viento (Geoje)",
      "zh": "巨济风之丘",
      "ru": "Ветреный холм (Кодже)"
    }
  },
  {
    "id": "gn-002b",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "거제",
    "cityEn": "Geoje",
    "isCafe": false,
    "name": {
      "ko": "거제 매미성",
      "en": "Maemiseong Fortress",
      "ja": "巨済 セミ城",
      "es": "Fortaleza Maemiseong",
      "zh": "巨济蝉城",
      "ru": "Крепость Мэмисон на Кодже"
    }
  },
  {
    "id": "gn-003",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "거제",
    "cityEn": "Geoje",
    "isCafe": false,
    "name": {
      "ko": "거제 외도 보타니아",
      "en": "Oedo Botania",
      "ja": "巨済 外島ボタニア",
      "es": "Jardín Insular Oedo Botania",
      "zh": "巨济外岛海上植物园",
      "ru": "Остров-сад Оэдо Ботания"
    }
  },
  {
    "id": "gn-003b",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "거제",
    "cityEn": "Geoje",
    "isCafe": false,
    "name": {
      "ko": "거제식물원 정글돔",
      "en": "Geoje Botanical Garden Jungle Dome",
      "ja": "巨済植物園 ジャングルドーム",
      "es": "Domo Tropical Jardín Botánico de Geoje",
      "zh": "巨济植物园热带穹顶温室",
      "ru": "Тропический купол Ботанического сада Кодже"
    }
  },
  {
    "id": "gn-004",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "남해",
    "cityEn": "Namhae",
    "isCafe": false,
    "name": {
      "ko": "남해 독일마을",
      "en": "Namhae German Village",
      "ja": "南海 ドイツ村",
      "es": "Pueblo Alemán de Namhae",
      "zh": "南海德国村",
      "ru": "Немецкая деревня в Намхэ"
    }
  },
  {
    "id": "gn-004b",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "남해",
    "cityEn": "Namhae",
    "isCafe": false,
    "name": {
      "ko": "남해 보리암",
      "en": "Boriam Hermitage",
      "ja": "南海 菩提庵",
      "es": "Ermita Boriam",
      "zh": "南海菩提庵",
      "ru": "Храм Пориам в Намхэ"
    }
  },
  {
    "id": "gn-004c",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "남해",
    "cityEn": "Namhae",
    "isCafe": false,
    "name": {
      "ko": "남해 가천 다랭이마을",
      "en": "Namhae Daraengi Village",
      "ja": "南海 加川ダレンイ村",
      "es": "Aldea en Terrazas Daraengi",
      "zh": "南海加川梯田村",
      "ru": "Террасная деревня Тарэнъи"
    }
  },
  {
    "id": "gn-005b",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "창원",
    "cityEn": "Changwon",
    "isCafe": false,
    "name": {
      "ko": "창원 진해 여좌천",
      "en": "Yeojwacheon Romance Bridge (Jinhae)",
      "ja": "鎮海 余佐川 ロマンス橋",
      "es": "Arroyo Yeojwacheon (Jinhae)",
      "zh": "昌原镇海余佐川",
      "ru": "Ручей Ёджвачхон в Чинхэ"
    }
  },
  {
    "id": "gn-005c",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "창원",
    "cityEn": "Changwon",
    "isCafe": false,
    "name": {
      "ko": "창원 진해 경화역",
      "en": "Gyeonghwa Station Cherry Blossom Park",
      "ja": "鎮海 慶和駅 桜並木",
      "es": "Estación de Cerezos Gyeonghwa",
      "zh": "昌原镇海庆和站",
      "ru": "Станция Кёнхва (парк сакуры)"
    }
  },
  {
    "id": "gn-005",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "진주",
    "cityEn": "Jinju",
    "isCafe": false,
    "name": {
      "ko": "진주성",
      "en": "Jinjuseong Fortress",
      "ja": "晋州城",
      "es": "Fortaleza Jinjuseong",
      "zh": "晋州城",
      "ru": "Крепость Чинджусон"
    }
  },
  {
    "id": "gn-005d",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "진주",
    "cityEn": "Jinju",
    "isCafe": false,
    "name": {
      "ko": "촉석루",
      "en": "Chokseoknu Pavilion",
      "ja": "晋州 矗石楼",
      "es": "Pabellón Chokseoknu",
      "zh": "晋州矗石楼",
      "ru": "Павильон Чхоксокну"
    }
  },
  {
    "id": "gn-006",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "사천",
    "cityEn": "Sacheon",
    "isCafe": false,
    "name": {
      "ko": "사천 바다케이블카",
      "en": "Sacheon Sea Cable Car",
      "ja": "泗川 海上ケーブルカー",
      "es": "Teleférico Marino de Sacheon",
      "zh": "泗川海上缆车",
      "ru": "Морская канатная дорога Сачхон"
    }
  },
  {
    "id": "gn-006b",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "양산",
    "cityEn": "Yangsan",
    "isCafe": false,
    "name": {
      "ko": "양산 통도사",
      "en": "Tongdosa Temple",
      "ja": "梁山 通度寺",
      "es": "Templo Tongdosa",
      "zh": "梁山通度寺",
      "ru": "Храм Тхондоса в Янсане"
    }
  },
  {
    "id": "gn-006c",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "하동",
    "cityEn": "Hadong",
    "isCafe": false,
    "name": {
      "ko": "하동 화개장터",
      "en": "Hwagae Market",
      "ja": "河東 花開市場",
      "es": "Mercado de Hwagae",
      "zh": "河东花开集市",
      "ru": "Традиционный рынок Хвагэ"
    }
  },
  {
    "id": "gn-006d",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "하동",
    "cityEn": "Hadong",
    "isCafe": false,
    "name": {
      "ko": "하동 쌍계사",
      "en": "Ssanggyesa Temple",
      "ja": "河東 双磎寺",
      "es": "Templo Ssanggyesa",
      "zh": "河东双磎寺",
      "ru": "Храм Ссангеса в Хадоне"
    }
  },
  {
    "id": "gn-cafe-01",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "통영",
    "cityEn": "Tongyeong",
    "isCafe": true,
    "name": {
      "ko": "통영 클라우드힐",
      "en": "Cloud Hill Tongyeong",
      "ja": "統営 クラウドヒル",
      "es": "Cloud Hill Tongyeong",
      "zh": "统营 Cloud Hill 海景露台咖啡",
      "ru": "Cloud Hill Тхонъён"
    }
  },
  {
    "id": "gn-cafe-02",
    "countryCode": "KR",
    "provinceCode": "GYEONGNAM",
    "cityKo": "거제",
    "cityEn": "Geoje",
    "isCafe": true,
    "name": {
      "ko": "거제 외도널서리",
      "en": "Oedo Nursery Cafe",
      "ja": "巨済 外島ナーサリー",
      "es": "Oedo Nursery Geoje",
      "zh": "巨济岛 外岛植物园海景咖啡",
      "ru": "Oedo Nursery Кодже"
    }
  },
  {
    "id": "jb-001",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "전주",
    "cityEn": "Jeonju",
    "isCafe": false,
    "name": {
      "ko": "전주한옥마을",
      "en": "Jeonju Hanok Village",
      "ja": "全州韓屋村",
      "es": "Aldea Hanok de Jeonju",
      "zh": "全州韩屋村",
      "ru": "Деревня ханок Чонджу"
    }
  },
  {
    "id": "jb-001b",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "전주",
    "cityEn": "Jeonju",
    "isCafe": false,
    "name": {
      "ko": "경기전",
      "en": "Gyeonggijeon Shrine",
      "ja": "慶基殿",
      "es": "Santuario Gyeonggijeon",
      "zh": "全州庆基殿",
      "ru": "Святилище Кёнгиджон"
    }
  },
  {
    "id": "jb-001c",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "전주",
    "cityEn": "Jeonju",
    "isCafe": false,
    "name": {
      "ko": "전동성당",
      "en": "Jeondong Catholic Church",
      "ja": "殿洞聖堂",
      "es": "Iglesia Católica de Jeondong",
      "zh": "全州殿洞圣堂",
      "ru": "Собор Чондон в Чонджу"
    }
  },
  {
    "id": "jb-002",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "전주",
    "cityEn": "Jeonju",
    "isCafe": false,
    "name": {
      "ko": "전주 남부시장 야시장",
      "en": "Jeonju Nambu Night Market",
      "ja": "全州南部市場 ナイトマーケット",
      "es": "Mercado Nocturno Nambu de Jeonju",
      "zh": "全州南部市场夜市",
      "ru": "Ночной рынок Намбу в Чонджу"
    }
  },
  {
    "id": "jb-003",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "군산",
    "cityEn": "Gunsan",
    "isCafe": false,
    "name": {
      "ko": "군산 근대역사박물관",
      "en": "Gunsan Modern History Museum",
      "ja": "群山近代歴史博物館",
      "es": "Museo de Historia Moderna de Gunsan",
      "zh": "群山近代历史博物馆",
      "ru": "Музей современной истории Кунсана"
    }
  },
  {
    "id": "jb-003b",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "군산",
    "cityEn": "Gunsan",
    "isCafe": false,
    "name": {
      "ko": "경암동 철길마을",
      "en": "Gyeongam-dong Railroad Village",
      "ja": "京岩洞 線路村",
      "es": "Aldea Ferroviaria de Gyeongam-dong",
      "zh": "群山京岩洞铁路村",
      "ru": "Железнодорожная деревня Кёнъамдон"
    }
  },
  {
    "id": "jb-003c",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "군산",
    "cityEn": "Gunsan",
    "isCafe": false,
    "name": {
      "ko": "초원사진관",
      "en": "Chowon Photo Studio",
      "ja": "草原写真館",
      "es": "Estudio Fotográfico Chowon",
      "zh": "草原照相馆",
      "ru": "Фотоателье Чховон"
    }
  },
  {
    "id": "jb-004",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "부안",
    "cityEn": "Buan",
    "isCafe": false,
    "name": {
      "ko": "부안 채석강",
      "en": "Chaeseokgang Cliffs",
      "ja": "扶安 彩石江",
      "es": "Acantilados de Chaeseokgang",
      "zh": "扶安采石江",
      "ru": "Скалы Чхэсоккан в Пуане"
    }
  },
  {
    "id": "jb-004c",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "부안",
    "cityEn": "Buan",
    "isCafe": false,
    "name": {
      "ko": "격포해수욕장",
      "en": "Gyeokpo Beach",
      "ja": "格浦海水浴場",
      "es": "Playa de Gyeokpo",
      "zh": "格浦海水浴场",
      "ru": "Пляж Кёкпхо"
    }
  },
  {
    "id": "jb-004b",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "부안",
    "cityEn": "Buan",
    "isCafe": false,
    "name": {
      "ko": "변산반도 국립공원",
      "en": "Byeonsanbando National Park",
      "ja": "辺山半島国立公園",
      "es": "Parque Nacional Byeonsanbando",
      "zh": "边山半岛国立公园",
      "ru": "Национальный парк Пёнсанбандо"
    }
  },
  {
    "id": "jb-006",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "정읍",
    "cityEn": "Jeongeup",
    "isCafe": false,
    "name": {
      "ko": "정읍 내장산 국립공원",
      "en": "Naejangsan National Park",
      "ja": "井邑 内蔵山国立公園",
      "es": "Parque Nacional Naejangsan",
      "zh": "井邑内藏山国立公园",
      "ru": "Национальный парк Нэчжансан"
    }
  },
  {
    "id": "jb-005",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "남원",
    "cityEn": "Namwon",
    "isCafe": false,
    "name": {
      "ko": "남원 광한루원",
      "en": "Gwanghalluwon Garden",
      "ja": "南原 広寒楼苑",
      "es": "Jardín Gwanghalluwon",
      "zh": "南原广寒楼苑",
      "ru": "Сад Кванхаллувон в Намвоне"
    }
  },
  {
    "id": "jb-005b",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "진안",
    "cityEn": "Jinan",
    "isCafe": false,
    "name": {
      "ko": "진안 마이산 탑사",
      "en": "Maisan Tapsa Temple",
      "ja": "鎮安 馬耳山 塔寺",
      "es": "Templo Tapsa del Monte Maisan",
      "zh": "镇安马耳山塔寺",
      "ru": "Храм Тапса на горе Маисан"
    }
  },
  {
    "id": "jb-007",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "무주",
    "cityEn": "Muju",
    "isCafe": false,
    "name": {
      "ko": "무주 태권도원",
      "en": "Taekwondowon",
      "ja": "茂朱 テコンドー園",
      "es": "Parque Taekwondowon de Muju",
      "zh": "茂朱跆拳道园",
      "ru": "Центр тхэквондо Тхэквондовон"
    }
  },
  {
    "id": "jb-cafe-01",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "전주",
    "cityEn": "Jeonju",
    "isCafe": true,
    "name": {
      "ko": "전주 전망카페",
      "en": "Jeonmang Hanok View Cafe",
      "ja": "全州 展望カフェ",
      "es": "Cafe Jeonmang Jeonju",
      "zh": "全州 展望韩屋全景咖啡馆",
      "ru": "Панорамное кафе Чонман"
    }
  },
  {
    "id": "jb-cafe-02",
    "countryCode": "KR",
    "provinceCode": "JEONBUK",
    "cityKo": "완주",
    "cityEn": "Wanju",
    "isCafe": true,
    "name": {
      "ko": "완주 아원고택",
      "en": "Awon Hanok Cafe & Gallery",
      "ja": "完州 我園古宅（アウォンゴテク）",
      "es": "Awon Hanok & Gallery Wanju",
      "zh": "完州 我园古宅画廊咖啡",
      "ru": "Галерея-кафе Авон в Ванджу"
    }
  },
  {
    "id": "jn-001",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "여수",
    "cityEn": "Yeosu",
    "isCafe": false,
    "name": {
      "ko": "여수 해상케이블카",
      "en": "Yeosu Marine Cable Car",
      "ja": "麗水海上ケーブルカー",
      "es": "Teleférico Marino de Yeosu",
      "zh": "丽水海上缆车",
      "ru": "Морская канатная дорога Ёсу"
    }
  },
  {
    "id": "jn-001b",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "여수",
    "cityEn": "Yeosu",
    "isCafe": false,
    "name": {
      "ko": "오동도",
      "en": "Odongdo Island",
      "ja": "梧桐島",
      "es": "Isla Odongdo",
      "zh": "丽水梧桐岛",
      "ru": "Остров Одондо"
    }
  },
  {
    "id": "jn-002",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "여수",
    "cityEn": "Yeosu",
    "isCafe": false,
    "name": {
      "ko": "여수 낭만포차거리",
      "en": "Yeosu Romantic Pocha Street",
      "ja": "麗水 浪漫ポチャ通り",
      "es": "Calle Pocha Romántica de Yeosu",
      "zh": "丽水浪漫布车街",
      "ru": "Романтическая улица пхочха в Ёсу"
    }
  },
  {
    "id": "jn-002d",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "여수",
    "cityEn": "Yeosu",
    "isCafe": false,
    "name": {
      "ko": "여수 이순신광장",
      "en": "Yi Sun-sin Square",
      "ja": "麗水 李舜臣広場",
      "es": "Plaza Yi Sun-sin",
      "zh": "丽水李舜臣广场",
      "ru": "Площадь Ли Сунсина"
    }
  },
  {
    "id": "jn-002c",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "여수",
    "cityEn": "Yeosu",
    "isCafe": false,
    "name": {
      "ko": "여수 아르떼뮤지엄",
      "en": "Arte Museum Yeosu",
      "ja": "麗水アルテミュージアム",
      "es": "Museo Arte de Yeosu",
      "zh": "丽水 Arte Museum 美术馆",
      "ru": "Музей медиаискусства Arte Ёсу"
    }
  },
  {
    "id": "jn-002b",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "여수",
    "cityEn": "Yeosu",
    "isCafe": false,
    "name": {
      "ko": "여수 향일암",
      "en": "Hyangiram Hermitage",
      "ja": "麗水 向日庵",
      "es": "Ermita Hyangiram",
      "zh": "丽水向日庵",
      "ru": "Скит Хянъирам в Ёсу"
    }
  },
  {
    "id": "jn-003",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "순천",
    "cityEn": "Suncheon",
    "isCafe": false,
    "name": {
      "ko": "순천만국가정원",
      "en": "Suncheonman Bay National Garden",
      "ja": "順天湾国家庭園",
      "es": "Jardín Nacional de la Bahía de Suncheon",
      "zh": "顺天湾国家园林",
      "ru": "Национальный сад залива Сунчхон"
    }
  },
  {
    "id": "jn-003b",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "순천",
    "cityEn": "Suncheon",
    "isCafe": false,
    "name": {
      "ko": "순천만습지",
      "en": "Suncheonman Wetland Reserve",
      "ja": "順天湾湿地",
      "es": "Humedal de la Bahía de Suncheon",
      "zh": "顺天湾湿地",
      "ru": "Водно-болотный заповедник Сунчхонман"
    }
  },
  {
    "id": "jn-004",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "순천",
    "cityEn": "Suncheon",
    "isCafe": false,
    "name": {
      "ko": "순천 낙안읍성",
      "en": "Naganeupseong Folk Village",
      "ja": "順天 楽安邑城",
      "es": "Aldea Fortificada Naganeupseong",
      "zh": "顺天乐安邑城",
      "ru": "Крепость-деревня Наганыпсон"
    }
  },
  {
    "id": "jn-005",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "담양",
    "cityEn": "Damyang",
    "isCafe": false,
    "name": {
      "ko": "담양 죽녹원",
      "en": "Juknokwon Bamboo Garden",
      "ja": "潭陽 竹緑苑",
      "es": "Bosque de Bambú Juknokwon",
      "zh": "潭阳竹绿苑",
      "ru": "Бамбуковый лес Чунноквон"
    }
  },
  {
    "id": "jn-005b",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "담양",
    "cityEn": "Damyang",
    "isCafe": false,
    "name": {
      "ko": "담양 메타세쿼이아길",
      "en": "Damyang Metasequoia Road",
      "ja": "潭陽 メタセコイア並木道",
      "es": "Avenida de Metasecuoyas de Damyang",
      "zh": "潭阳水杉林荫路",
      "ru": "Аллея метасеквой в Тамяне"
    }
  },
  {
    "id": "jn-006",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "보성",
    "cityEn": "Boseong",
    "isCafe": false,
    "name": {
      "ko": "보성 대한다원 녹차밭",
      "en": "Boseong Green Tea Plantation",
      "ja": "宝城 大韓茶園 緑茶畑",
      "es": "Plantación de Té Verde de Boseong",
      "zh": "宝城大韩茶园绿茶田",
      "ru": "Чайные плантации Посон"
    }
  },
  {
    "id": "jn-006b",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "목포",
    "cityEn": "Mokpo",
    "isCafe": false,
    "name": {
      "ko": "목포 해상케이블카",
      "en": "Mokpo Marine Cable Car",
      "ja": "木浦海上ケーブルカー",
      "es": "Teleférico Marino de Mokpo",
      "zh": "木浦海上缆车",
      "ru": "Морская канатная дорога Мокпхо"
    }
  },
  {
    "id": "jn-006c",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "목포",
    "cityEn": "Mokpo",
    "isCafe": false,
    "name": {
      "ko": "목포 유달산",
      "en": "Yudalsan Mountain",
      "ja": "木浦 儒達山",
      "es": "Monte Yudalsan",
      "zh": "木浦儒达山",
      "ru": "Гора Юдальсан"
    }
  },
  {
    "id": "jn-007",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "신안",
    "cityEn": "Sinan",
    "isCafe": false,
    "name": {
      "ko": "신안 퍼플섬",
      "en": "Sinan Purple Island",
      "ja": "新安 パープル島",
      "es": "Isla Púrpura de Sinan",
      "zh": "新安紫色岛",
      "ru": "Фиолетовый остров в Синане"
    }
  },
  {
    "id": "jn-cafe-01",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "여수",
    "cityEn": "Yeosu",
    "isCafe": true,
    "name": {
      "ko": "여수 모이핀",
      "en": "Moifin Ocean Cafe Yeosu",
      "ja": "麗水 モイフィン",
      "es": "Moifin Ocean Cafe Yeosu",
      "zh": "丽水 Moifin 悬崖海景咖啡馆",
      "ru": "Moifin Йосу"
    }
  },
  {
    "id": "jn-cafe-02",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "여수",
    "cityEn": "Yeosu",
    "isCafe": true,
    "name": {
      "ko": "여수 낭만카페",
      "en": "Nangman Cafe Yeosu",
      "ja": "麗水 浪漫カフェ",
      "es": "Cafe Nangman Yeosu",
      "zh": "丽水 浪漫咖啡馆",
      "ru": "Романтичное кафе Нанман Йосу"
    }
  },
  {
    "id": "jn-cafe-03",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "담양",
    "cityEn": "Damyang",
    "isCafe": true,
    "name": {
      "ko": "담양 서플라이",
      "en": "Supply Cafe Damyang",
      "ja": "潭陽 サプライ",
      "es": "Supply Cafe Damyang",
      "zh": "潭阳 Supply 复古仓库咖啡",
      "ru": "Supply Тамъян"
    }
  },
  {
    "id": "jn-cafe-04",
    "countryCode": "KR",
    "provinceCode": "JEONNAM",
    "cityKo": "순천",
    "cityEn": "Suncheon",
    "isCafe": true,
    "name": {
      "ko": "순천 브루웍스",
      "en": "Brewworks Suncheon",
      "ja": "順天 ブリューワークス",
      "es": "Brewworks Suncheon",
      "zh": "顺天 Brewworks 谷仓烘焙咖啡",
      "ru": "Brewworks Сунчхон"
    }
  },
  {
    "id": "gj-001",
    "countryCode": "KR",
    "provinceCode": "GWANGJU",
    "cityKo": "광주",
    "cityEn": "Gwangju",
    "isCafe": false,
    "name": {
      "ko": "국립아시아문화전당 ACC",
      "en": "Asia Culture Center (ACC)",
      "ja": "国立アジア文化殿堂 (ACC)",
      "es": "Centro de Cultura Asiática (ACC)",
      "zh": "国立亚洲文化殿堂 (ACC)",
      "ru": "Азиатский культурный центр (ACC)"
    }
  },
  {
    "id": "gj-002",
    "countryCode": "KR",
    "provinceCode": "GWANGJU",
    "cityKo": "광주",
    "cityEn": "Gwangju",
    "isCafe": false,
    "name": {
      "ko": "양림동 펭귄마을",
      "en": "Yangnim-dong Penguin Village",
      "ja": "楊林洞 ペンギン村",
      "es": "Aldea Pingüino de Yangnim-dong",
      "zh": "杨林洞企鹅村",
      "ru": "Деревня пингвинов Яннимдон"
    }
  },
  {
    "id": "gj-003b",
    "countryCode": "KR",
    "provinceCode": "GWANGJU",
    "cityKo": "광주",
    "cityEn": "Gwangju",
    "isCafe": false,
    "name": {
      "ko": "1913송정역시장",
      "en": "1913 Songjeong Station Market",
      "ja": "1913松汀駅市場",
      "es": "Mercado 1913 Songjeong",
      "zh": "1913松汀站市场",
      "ru": "Рынок 1913 Сонджоннёк"
    }
  },
  {
    "id": "gj-003",
    "countryCode": "KR",
    "provinceCode": "GWANGJU",
    "cityKo": "광주",
    "cityEn": "Gwangju",
    "isCafe": false,
    "name": {
      "ko": "무등산 국립공원",
      "en": "Mudeungsan National Park",
      "ja": "無等山国立公園",
      "es": "Parque Nacional Mudeungsan",
      "zh": "无等山国立公园",
      "ru": "Национальный парк Мудынсан"
    }
  },
  {
    "id": "gj-cafe-01",
    "countryCode": "KR",
    "provinceCode": "GWANGJU",
    "cityKo": "광주",
    "cityEn": "Gwangju",
    "isCafe": true,
    "name": {
      "ko": "광주 세컨드원",
      "en": "Secondone Cafe Gwangju",
      "ja": "光州 セカンドワン",
      "es": "Secondone Cafe Gwangju",
      "zh": "光州 Secondone 艺术花园咖啡",
      "ru": "Secondone Кванджу"
    }
  },
  {
    "id": "jj-001",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "서귀포",
    "cityEn": "Seogwipo",
    "isCafe": false,
    "name": {
      "ko": "성산일출봉",
      "en": "Seongsan Ilchulbong (Sunrise Peak)",
      "ja": "城山日出峰",
      "es": "Pico Seongsan Ilchulbong",
      "zh": "城山日出峰",
      "ru": "Пик Сонсан Ильчхульбон"
    }
  },
  {
    "id": "jj-001b",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "서귀포",
    "cityEn": "Seogwipo",
    "isCafe": false,
    "name": {
      "ko": "광치기해변",
      "en": "Gwangchigi Beach",
      "ja": "広峙其海岸",
      "es": "Playa de Gwangchigi",
      "zh": "广峙其海滩",
      "ru": "Пляж Кванчхиги"
    }
  },
  {
    "id": "jj-002",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "우도",
    "cityEn": "Udo",
    "isCafe": false,
    "name": {
      "ko": "우도",
      "en": "Udo Island",
      "ja": "牛島",
      "es": "Isla de Udo",
      "zh": "牛岛",
      "ru": "Остров Удо"
    }
  },
  {
    "id": "jj-003",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "서귀포",
    "cityEn": "Seogwipo",
    "isCafe": false,
    "name": {
      "ko": "섭지코지",
      "en": "Seopjikoji",
      "ja": "渉地コジ",
      "es": "Cabo Seopjikoji",
      "zh": "涉地可支",
      "ru": "Мыс Сопчикоджи"
    }
  },
  {
    "id": "jj-004",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "조천",
    "cityEn": "Jocheon",
    "isCafe": false,
    "name": {
      "ko": "함덕해수욕장",
      "en": "Hamdeok Beach",
      "ja": "咸徳海水浴場",
      "es": "Playa de Hamdeok",
      "zh": "咸德海水浴场",
      "ru": "Пляж Хамдок"
    }
  },
  {
    "id": "jj-004b",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "구좌",
    "cityEn": "Gujwa",
    "isCafe": false,
    "name": {
      "ko": "월정리해변",
      "en": "Woljeongri Beach",
      "ja": "月汀里ビーチ",
      "es": "Playa de Woljeongri",
      "zh": "月汀里海滩",
      "ru": "Пляж Вольджонни"
    }
  },
  {
    "id": "jj-004c",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "구좌",
    "cityEn": "Gujwa",
    "isCafe": false,
    "name": {
      "ko": "비자림",
      "en": "Bijarim Forest",
      "ja": "榧子林",
      "es": "Bosque de Bijarim",
      "zh": "济州榧子林",
      "ru": "Мускатный лес Пиджарим"
    }
  },
  {
    "id": "jj-005",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "구좌",
    "cityEn": "Gujwa",
    "isCafe": false,
    "name": {
      "ko": "스누피가든",
      "en": "Snoopy Garden",
      "ja": "スヌーピーガーデン",
      "es": "Snoopy Garden",
      "zh": "济州史努比花园",
      "ru": "Парк Snoopy Garden"
    }
  },
  {
    "id": "jj-008",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "한림",
    "cityEn": "Hallim",
    "isCafe": false,
    "name": {
      "ko": "협재해수욕장",
      "en": "Hyeopjae Beach",
      "ja": "挟才海水浴場",
      "es": "Playa de Hyeopjae",
      "zh": "挟才海水浴场",
      "ru": "Пляж Хёпчжэ"
    }
  },
  {
    "id": "jj-008b",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "애월",
    "cityEn": "Aewol",
    "isCafe": false,
    "name": {
      "ko": "애월 한담해안산책로",
      "en": "Aewol Handam Coastal Trail",
      "ja": "涯月 漢潭海岸散歩道",
      "es": "Sendero Costero de Aewol",
      "zh": "涯月汉潭海岸散步路",
      "ru": "Прибрежная тропа Хандам в Эволе"
    }
  },
  {
    "id": "jj-010",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "안덕",
    "cityEn": "Andeok",
    "isCafe": false,
    "name": {
      "ko": "용머리해안",
      "en": "Yongmeori Coast",
      "ja": "龍頭海岸",
      "es": "Costa de Yongmeori",
      "zh": "龙头海岸",
      "ru": "Побережье Ёнмори"
    }
  },
  {
    "id": "jj-010b",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "안덕",
    "cityEn": "Andeok",
    "isCafe": false,
    "name": {
      "ko": "산방산",
      "en": "Sanbangsan Mountain",
      "ja": "山房山",
      "es": "Monte Sanbangsan",
      "zh": "济州山房山",
      "ru": "Гора Санбансан"
    }
  },
  {
    "id": "jj-011",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "안덕",
    "cityEn": "Andeok",
    "isCafe": false,
    "name": {
      "ko": "오설록 티뮤지엄",
      "en": "Osulloc Tea Museum",
      "ja": "オ설록 ティーミュージアム",
      "es": "Museo del Té Osulloc",
      "zh": "雪绿茶博物馆",
      "ru": "Музей чая Osulloc"
    }
  },
  {
    "id": "jj-009",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "서귀포",
    "cityEn": "Seogwipo",
    "isCafe": false,
    "name": {
      "ko": "카멜리아힐",
      "en": "Camellia Hill",
      "ja": "カメリアヒル",
      "es": "Jardín Camellia Hill",
      "zh": "山茶花之丘 (Camellia Hill)",
      "ru": "Парк камелий Camellia Hill"
    }
  },
  {
    "id": "jj-009b",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "애월",
    "cityEn": "Aewol",
    "isCafe": false,
    "name": {
      "ko": "9.81파크",
      "en": "9.81 Park Jeju",
      "ja": "9.81パーク済州",
      "es": "Parque 9.81 Jeju",
      "zh": "济州 9.81 重力赛车公园",
      "ru": "Парк грави-картинга 9.81"
    }
  },
  {
    "id": "jj-007",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "중문",
    "cityEn": "Jungmun",
    "isCafe": false,
    "name": {
      "ko": "주상절리대",
      "en": "Jusangjeolli Cliff",
      "ja": "中文大浦 柱状節理帯",
      "es": "Acantilado Jusangjeolli",
      "zh": "中文大浦柱状节理带",
      "ru": "Базальтовые скалы Чусанчжолли"
    }
  },
  {
    "id": "jj-007b",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "서귀포",
    "cityEn": "Seogwipo",
    "isCafe": false,
    "name": {
      "ko": "천지연폭포",
      "en": "Cheonjiyeon Waterfall",
      "ja": "天地淵の滝",
      "es": "Cascada Cheonjiyeon",
      "zh": "天地渊瀑布",
      "ru": "Водопад Чхонджиён"
    }
  },
  {
    "id": "jj-006",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "한라산",
    "cityEn": "Hallasan",
    "isCafe": false,
    "name": {
      "ko": "한라산 국립공원",
      "en": "Hallasan National Park",
      "ja": "漢拏山国立公園",
      "es": "Parque Nacional Hallasan",
      "zh": "汉拿山国立公园",
      "ru": "Национальный парк Халласан"
    }
  },
  {
    "id": "jj-012",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "제주시",
    "cityEn": "Jeju City",
    "isCafe": false,
    "name": {
      "ko": "제주동문재래시장",
      "en": "Jeju Dongmun Market",
      "ja": "済州東門在来市場",
      "es": "Mercado Tradicional Dongmun",
      "zh": "济州东门传统市场",
      "ru": "Традиционный рынок Тонмун"
    }
  },
  {
    "id": "jj-cafe-01",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "애월",
    "cityEn": "Aewol",
    "isCafe": true,
    "name": {
      "ko": "애월 레이지 펌프",
      "en": "Lazy Pump Aewol",
      "ja": "涯月 レイジーポンプ",
      "es": "Lazy Pump Aewol",
      "zh": "涯月 Lazy Pump 海景钢琴咖啡",
      "ru": "Lazy Pump Эволь Чеджу"
    }
  },
  {
    "id": "jj-cafe-02",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "애월",
    "cityEn": "Aewol",
    "isCafe": true,
    "name": {
      "ko": "애월 노티드 제주",
      "en": "Cafe Knotted Jeju",
      "ja": "涯月 カフェ ノーティッド済州",
      "es": "Cafe Knotted Jeju Aewol",
      "zh": "涯月 Knotted 济州海景甜甜圈咖啡",
      "ru": "Cafe Knotted Чеджу Эволь"
    }
  },
  {
    "id": "jj-cafe-03",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "구좌",
    "cityEn": "Gujwa",
    "isCafe": true,
    "name": {
      "ko": "구좌 런던베이글뮤지엄 제주",
      "en": "London Bagel Museum Jeju",
      "ja": "旧左 ロンドンベーグルミュージアム済州",
      "es": "London Bagel Museum Jeju",
      "zh": "旧左 伦敦贝果博物馆济州海景店",
      "ru": "London Bagel Museum Чеджу"
    }
  },
  {
    "id": "jj-cafe-04",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "구좌",
    "cityEn": "Gujwa",
    "isCafe": true,
    "name": {
      "ko": "구좌 카페 무문",
      "en": "Cafe Moomoon Jeju",
      "ja": "旧左 カフェ ムムン",
      "es": "Cafe Moomoon Jeju",
      "zh": "旧左 Moomoon 无门海景咖啡馆",
      "ru": "Cafe Moomoon Чеджу"
    }
  },
  {
    "id": "jj-cafe-05",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "구좌",
    "cityEn": "Gujwa",
    "isCafe": true,
    "name": {
      "ko": "구좌 모알보알",
      "en": "Moalboal Sehwa Jeju",
      "ja": "旧左 モアルボアル済州",
      "es": "Moalboal Cafe Sehwa Jeju",
      "zh": "旧左 Moalboal 细花海滩风情咖啡",
      "ru": "Moalboal Сехва Чеджу"
    }
  },
  {
    "id": "jj-cafe-06",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "서귀포",
    "cityEn": "Seogwipo",
    "isCafe": true,
    "name": {
      "ko": "산방산 원앤온리",
      "en": "One and Only Sanbangsan",
      "ja": "山房山 ワンアンドオンリー",
      "es": "One and Only Sanbangsan",
      "zh": "山房山 One and Only 绝壁山海咖啡",
      "ru": "One and Only Санбансан"
    }
  },
  {
    "id": "jj-cafe-07",
    "countryCode": "KR",
    "provinceCode": "JEJU",
    "cityKo": "표선",
    "cityEn": "Pyoseon",
    "isCafe": true,
    "name": {
      "ko": "표선 보롬왓",
      "en": "Boromwat Cafe & Garden",
      "ja": "表善 ボロムワット",
      "es": "Boromwat Cafe Jeju",
      "zh": "表善 Boromwat 四季花海咖啡庄园",
      "ru": "Боромват кафе и цветочная ферма"
    }
  },
  {
    "id": "jp-tyo-01",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": false,
    "name": {
      "ko": "센소지",
      "en": "Senso-ji Temple",
      "ja": "浅草寺",
      "es": "Templo Senso-ji",
      "zh": "浅草寺",
      "ru": "Храм Сэнсо-дзи"
    }
  },
  {
    "id": "jp-tyo-02",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": false,
    "name": {
      "ko": "시부야 스카이",
      "en": "Shibuya Sky",
      "ja": "渋谷スカイ",
      "es": "Mirador Shibuya Sky",
      "zh": "涩谷天空展望台",
      "ru": "Смотровая площадка Shibuya Sky"
    }
  },
  {
    "id": "jp-tyo-03",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": false,
    "name": {
      "ko": "메이지 진구",
      "en": "Meiji Jingu Shrine",
      "ja": "明治神宮",
      "es": "Santuario Meiji Jingu",
      "zh": "明治神宫",
      "ru": "Святилище Мэйдзи"
    }
  },
  {
    "id": "jp-tyo-04",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": false,
    "name": {
      "ko": "도쿄 타워",
      "en": "Tokyo Tower",
      "ja": "東京タワー",
      "es": "Torre de Tokio",
      "zh": "东京铁塔",
      "ru": "Токийская телебашня"
    }
  },
  {
    "id": "jp-tyo-05",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": false,
    "name": {
      "ko": "도쿄 스카이트리",
      "en": "Tokyo Skytree",
      "ja": "東京スカイツリー",
      "es": "Tokyo Skytree",
      "zh": "东京晴空塔",
      "ru": "Телебашня Tokyo Skytree"
    }
  },
  {
    "id": "jp-tyo-06",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": false,
    "name": {
      "ko": "아자부다이 팀랩 보더리스",
      "en": "teamLab Borderless Azabudai",
      "ja": "チームラボボーダレス 麻布台",
      "es": "teamLab Borderless Azabudai",
      "zh": "麻布台 teamLab 无界美术馆",
      "ru": "Музей teamLab Borderless в Азабудай"
    }
  },
  {
    "id": "jp-tyo-07",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": false,
    "name": {
      "ko": "신주쿠 교엔",
      "en": "Shinjuku Gyoen National Garden",
      "ja": "新宿御苑",
      "es": "Jardín Nacional Shinjuku Gyoen",
      "zh": "新宿御苑",
      "ru": "Национальный парк Синдзюку-Гёэн"
    }
  },
  {
    "id": "jp-tyo-08",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": false,
    "name": {
      "ko": "쓰키지 장외시장",
      "en": "Tsukiji Outer Market",
      "ja": "築地場外市場",
      "es": "Mercado Exterior de Tsukiji",
      "zh": "筑地场外市场",
      "ru": "Внешний рынок Цукидзи"
    }
  },
  {
    "id": "jp-tyo-09",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": true,
    "name": {
      "ko": "오모테산도 블루보틀 아오야마",
      "en": "Blue Bottle Coffee Aoyama Cafe",
      "ja": "ブルーボトルコーヒー 青山カフェ",
      "es": "Blue Bottle Coffee Aoyama",
      "zh": "蓝瓶咖啡 青山店",
      "ru": "Кофейня Blue Bottle в Аояме"
    }
  },
  {
    "id": "jp-tyo-10",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": true,
    "name": {
      "ko": "기요스미시라카와 커피 로스터리",
      "en": "Kiyosumi-Shirakawa Coffee Roastery Street",
      "ja": "清澄白河 ロースタリー巡り",
      "es": "Cafés de Tostadores Kiyosumi",
      "zh": "清澄白河烘焙咖啡街区",
      "ru": "Кофейный квартал Киёсуми-Сиракава"
    }
  },
  {
    "id": "jp-tyo-11",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": true,
    "name": {
      "ko": "요요기 파크 푸글렌 도쿄",
      "en": "Fuglen Tokyo Tomigaya",
      "ja": "フグレン トウキョウ",
      "es": "Fuglen Tokyo",
      "zh": "Fuglen 东京代代木公园店",
      "ru": "Кофейня Fuglen Tokyo"
    }
  },
  {
    "id": "jp-tyo-12",
    "countryCode": "JP",
    "provinceCode": "JP_TOKYO",
    "cityKo": "도쿄",
    "cityEn": "Tokyo",
    "isCafe": true,
    "name": {
      "ko": "아사쿠사 말차 카페 하타나카",
      "en": "Asakusa Matcha Atelier Suzukien",
      "ja": "浅草 壽々喜園 抹茶ジェラート",
      "es": "Atelier de Matcha Suzukien Asakusa",
      "zh": "浅草寿寿喜园浓郁抹茶",
      "ru": "Матча-ателье Suzukien в Асакусе"
    }
  },
  {
    "id": "jp-osa-01",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": false,
    "name": {
      "ko": "도톤보리 글리코 사인",
      "en": "Dotonbori Canal & Glico Sign",
      "ja": "道頓堀・グリコサイン",
      "es": "Dotonbori y Letrero Glico",
      "zh": "道顿堀与固力果霓虹",
      "ru": "Дотонбори и вывеска Глико"
    }
  },
  {
    "id": "jp-osa-02",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": false,
    "name": {
      "ko": "오사카성 천수각",
      "en": "Osaka Castle",
      "ja": "大阪城天守閣",
      "es": "Castillo de Osaka",
      "zh": "大阪城天守阁",
      "ru": "Замок Осака"
    }
  },
  {
    "id": "jp-osa-03",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": false,
    "name": {
      "ko": "유니버설 스튜디오 재팬",
      "en": "Universal Studios Japan",
      "ja": "ユニバーサル・スタジオ・ジャパン",
      "es": "Universal Studios Japan",
      "zh": "日本环球影城",
      "ru": "Universal Studios Japan"
    }
  },
  {
    "id": "jp-osa-04",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": false,
    "name": {
      "ko": "우메다 스카이 빌딩",
      "en": "Umeda Sky Building",
      "ja": "梅田スカイビル 空中庭園",
      "es": "Umeda Sky Building",
      "zh": "蓝天大厦空中庭园",
      "ru": "Небоскрёб Umeda Sky Building"
    }
  },
  {
    "id": "jp-osa-05",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": false,
    "name": {
      "ko": "구로몬 시장",
      "en": "Kuromon Market",
      "ja": "黒門市場",
      "es": "Mercado Kuromon",
      "zh": "黑门市场",
      "ru": "Рынок Куромон"
    }
  },
  {
    "id": "jp-osa-06",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": false,
    "name": {
      "ko": "신세카이 쓰텐카쿠",
      "en": "Shinsekai & Tsutenkaku",
      "ja": "新世界・通天閣",
      "es": "Shinsekai y Torre Tsutenkaku",
      "zh": "新世界与通天阁",
      "ru": "Квартал Синсэкай и башня Цутэнкаку"
    }
  },
  {
    "id": "jp-osa-07",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": false,
    "name": {
      "ko": "오사카 가이유칸 수족관",
      "en": "Osaka Aquarium Kaiyukan",
      "ja": "海遊館",
      "es": "Acuario Kaiyukan de Osaka",
      "zh": "大阪海游馆",
      "ru": "Океанариум Кайюкан"
    }
  },
  {
    "id": "jp-osa-08",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": false,
    "name": {
      "ko": "아베노 하루카스 300",
      "en": "Harukas 300 Observatory",
      "ja": "あべのハルカス ハルカス300",
      "es": "Mirador Harukas 300",
      "zh": "阿倍野海阔天空展望台",
      "ru": "Смотровая площадка Harukas 300"
    }
  },
  {
    "id": "jp-osa-09",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": true,
    "name": {
      "ko": "나카자키초 레트로 카페거리",
      "en": "Nakazakicho Vintage Cafe Alley",
      "ja": "中崎町 レトロカフェ通り",
      "es": "Cafés Vintage de Nakazakicho",
      "zh": "中崎町复古咖啡街区",
      "ru": "Улочки винтажных кафе Накадзакитё"
    }
  },
  {
    "id": "jp-osa-10",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": true,
    "name": {
      "ko": "기타호리에 몬디알 카페",
      "en": "Mondial Kaffee 328 Kitahorie",
      "ja": "モンディアルカフェ328 北堀江",
      "es": "Mondial Kaffee 328 Kitahorie",
      "zh": "北堀江 Mondial Kaffee 咖啡馆",
      "ru": "Кофейня Mondial Kaffee 328"
    }
  },
  {
    "id": "jp-osa-11",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": true,
    "name": {
      "ko": "기타하마 리버사이드 마운틴 브루클린",
      "en": "Brooklyn Roasting Company Kitahama",
      "ja": "ブルックリンロースティングカンパニー 北浜",
      "es": "Brooklyn Roasting Kitahama",
      "zh": "北滨布鲁克林烘焙河景咖啡",
      "ru": "Кофейня у реки в Китахаме"
    }
  },
  {
    "id": "jp-osa-12",
    "countryCode": "JP",
    "provinceCode": "JP_OSAKA",
    "cityKo": "오사카",
    "cityEn": "Osaka",
    "isCafe": true,
    "name": {
      "ko": "아메리카무라 리로 커피 로스터스",
      "en": "Lilo Coffee Roasters Shinsaibashi",
      "ja": "リロコーヒーロースターズ 心斎橋",
      "es": "Lilo Coffee Roasters",
      "zh": "心斋桥 Lilo 手冲烘焙咖啡",
      "ru": "Обжарочная Lilo Coffee Roasters"
    }
  },
  {
    "id": "jp-kyo-01",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": false,
    "name": {
      "ko": "후시미 이나리 타이샤",
      "en": "Fushimi Inari Taisha",
      "ja": "伏見稲荷大社",
      "es": "Santuario Fushimi Inari",
      "zh": "伏见稻荷大社",
      "ru": "Святилище Фусими Инари"
    }
  },
  {
    "id": "jp-kyo-02",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": false,
    "name": {
      "ko": "기요미즈데라",
      "en": "Kiyomizu-dera Temple",
      "ja": "清水寺",
      "es": "Templo Kiyomizu-dera",
      "zh": "清水寺",
      "ru": "Храм Киёмидзу-дэра"
    }
  },
  {
    "id": "jp-kyo-03",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": false,
    "name": {
      "ko": "금각사",
      "en": "Kinkaku-ji Golden Pavilion",
      "ja": "金閣寺（鹿苑寺）",
      "es": "Pabellón Dorado Kinkaku-ji",
      "zh": "金阁寺",
      "ru": "Золотой павильон Кинкаку-дзи"
    }
  },
  {
    "id": "jp-kyo-04",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": false,
    "name": {
      "ko": "아라시야마 대나무 숲",
      "en": "Arashiyama Bamboo Grove",
      "ja": "嵐山 竹林の小径",
      "es": "Bosque de Bambú de Arashiyama",
      "zh": "岚山竹林小径",
      "ru": "Бамбуковая роща Арасияма"
    }
  },
  {
    "id": "jp-kyo-05",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": false,
    "name": {
      "ko": "기온 하나미코지",
      "en": "Gion Hanamikoji Street",
      "ja": "祇園 花見小路",
      "es": "Calle Hanamikoji en Gion",
      "zh": "祇园花见小路",
      "ru": "Улица Ханамикодзи в Гионе"
    }
  },
  {
    "id": "jp-kyo-06",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": false,
    "name": {
      "ko": "니시키 시장",
      "en": "Nishiki Market",
      "ja": "錦市場",
      "es": "Mercado Nishiki",
      "zh": "锦市场",
      "ru": "Рынок Нисики"
    }
  },
  {
    "id": "jp-kyo-07",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": false,
    "name": {
      "ko": "도게쓰쿄 다리",
      "en": "Togetsukyo Bridge",
      "ja": "渡月橋",
      "es": "Puente Togetsukyo",
      "zh": "渡月桥",
      "ru": "Мост Тогэцукё"
    }
  },
  {
    "id": "jp-kyo-08",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": false,
    "name": {
      "ko": "야사카 신사",
      "en": "Yasaka Shrine",
      "ja": "八坂神社",
      "es": "Santuario Yasaka",
      "zh": "八坂神社",
      "ru": "Святилище Ясака"
    }
  },
  {
    "id": "jp-kyo-09",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": true,
    "name": {
      "ko": "아라비카 교토 히가시야마",
      "en": "Percent Arabica Kyoto Higashiyama",
      "ja": "アラビカ 京都 東山",
      "es": "% Arabica Kyoto Higashiyama",
      "zh": "% Arabica 京都东山店",
      "ru": "Кофейня % Arabica Хигасияма"
    }
  },
  {
    "id": "jp-kyo-10",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": true,
    "name": {
      "ko": "아라비카 교토 아라시야마",
      "en": "Percent Arabica Kyoto Arashiyama",
      "ja": "アラビカ 京都 嵐山",
      "es": "% Arabica Kyoto Arashiyama",
      "zh": "% Arabica 京都岚山店",
      "ru": "Кофейня % Arabica Арасияма"
    }
  },
  {
    "id": "jp-kyo-11",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": true,
    "name": {
      "ko": "니넨자카 다다미 스타벅스",
      "en": "Starbucks Kyoto Ninenzaka Yasaka Chaya",
      "ja": "スターバックス 京都二寧坂ヤサカ茶屋",
      "es": "Starbucks Tradicional Ninenzaka",
      "zh": "二宁坂百年町屋星巴克",
      "ru": "Традиционный Starbucks в Нинендзаке"
    }
  },
  {
    "id": "jp-kyo-12",
    "countryCode": "JP",
    "provinceCode": "JP_KYOTO",
    "cityKo": "교토",
    "cityEn": "Kyoto",
    "isCafe": true,
    "name": {
      "ko": "우지 말차 찻집 마츠키타엔",
      "en": "Uji Matcha Sweets House Matsukitaen",
      "ja": "宇治抹茶甘味処 まつきた園",
      "es": "Casa de Té y Dulces de Matcha Uji",
      "zh": "京都宇治抹茶和果子茶室",
      "ru": "Чайная удзи-маття и десертов"
    }
  },
  {
    "id": "jp-fuk-01",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "후쿠오카",
    "cityEn": "Fukuoka",
    "isCafe": false,
    "name": {
      "ko": "캐널시티 하카타",
      "en": "Canal City Hakata",
      "ja": "キャナルシティ博多",
      "es": "Canal City Hakata",
      "zh": "博多运河城",
      "ru": "Торговый комплекс Canal City Hakata"
    }
  },
  {
    "id": "jp-fuk-02",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "후쿠오카",
    "cityEn": "Fukuoka",
    "isCafe": false,
    "name": {
      "ko": "오호리 공원",
      "en": "Ohori Park",
      "ja": "大濠公園",
      "es": "Parque Ohori",
      "zh": "大濠公园",
      "ru": "Парк Охори"
    }
  },
  {
    "id": "jp-fuk-03",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "다자이후",
    "cityEn": "Dazaifu",
    "isCafe": false,
    "name": {
      "ko": "다자이후 텐만구",
      "en": "Dazaifu Tenmangu Shrine",
      "ja": "太宰府天満宮",
      "es": "Santuario Dazaifu Tenmangu",
      "zh": "太宰府天满宫",
      "ru": "Святилище Дадзайфу Тэммангу"
    }
  },
  {
    "id": "jp-fuk-04",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "후쿠오카",
    "cityEn": "Fukuoka",
    "isCafe": false,
    "name": {
      "ko": "후쿠오카 타워 모모치 해변",
      "en": "Fukuoka Tower & Momochi Seaside",
      "ja": "福岡タワー・ももち浜",
      "es": "Torre de Fukuoka y Playa Momochi",
      "zh": "福冈塔与百道海滨",
      "ru": "Башня Фукуока и пляж Момоти"
    }
  },
  {
    "id": "jp-fuk-05",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "후쿠오카",
    "cityEn": "Fukuoka",
    "isCafe": false,
    "name": {
      "ko": "나카스 포장마차 거리",
      "en": "Nakasu Yatai Street Stalls",
      "ja": "中洲屋台街",
      "es": "Puestos Nocturnos Yatai de Nakasu",
      "zh": "中洲屋台夜市",
      "ru": "Улица уличных кафе ятай в Накасу"
    }
  },
  {
    "id": "jp-fuk-06",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "이토시마",
    "cityEn": "Itoshima",
    "isCafe": false,
    "name": {
      "ko": "이토시마 사쿠라이 후타미가우라",
      "en": "Itoshima Sakurai Futamigaura Torii",
      "ja": "糸島 桜井二見ヶ浦 夫婦岩",
      "es": "Torii Blanco y Rocas de Itoshima",
      "zh": "丝岛白色鸟居与夫妇岩",
      "ru": "Белые тории и скалы Мэото-Ива в Итосиме"
    }
  },
  {
    "id": "jp-fuk-07",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "기타큐슈",
    "cityEn": "Kitakyushu",
    "isCafe": false,
    "name": {
      "ko": "모지코 레트로 지구",
      "en": "Mojiko Retro Harbour District",
      "ja": "門司港レトロ",
      "es": "Distrito Histórico Mojiko Retro",
      "zh": "门司港怀旧区",
      "ru": "Исторический порт Модзико Ретро"
    }
  },
  {
    "id": "jp-fuk-08",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "오이타 유후인",
    "cityEn": "Yufuin",
    "isCafe": false,
    "name": {
      "ko": "유후인 긴린코 호수",
      "en": "Yufuin Kinrin Lake & Yunotsubo",
      "ja": "由布院 金鱗湖・湯の坪街道",
      "es": "Lago Kinrin y Calle Yunotsubo en Yufuin",
      "zh": "由布院金鳞湖与汤之坪",
      "ru": "Озеро Кинрин в Юфуине"
    }
  },
  {
    "id": "jp-fuk-09",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "후쿠오카",
    "cityEn": "Fukuoka",
    "isCafe": true,
    "name": {
      "ko": "다이묘 카페 매뉴커피",
      "en": "Manucoffee Daimyo Espresso Bar",
      "ja": "マヌコーヒー 大名店",
      "es": "Manucoffee Daimyo",
      "zh": "大名 Manu Coffee 独立咖啡",
      "ru": "Кофейня Manucoffee в Даймё"
    }
  },
  {
    "id": "jp-fuk-10",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "후쿠오카",
    "cityEn": "Fukuoka",
    "isCafe": true,
    "name": {
      "ko": "텐진 아마다코탄",
      "en": "Amam Dacotan Bakery Cafe",
      "ja": "アマムダコタン 福岡",
      "es": "Panadería Amam Dacotan",
      "zh": "福冈 Amam Dacotan 手工烘焙",
      "ru": "Пекарня-кафе Amam Dacotan"
    }
  },
  {
    "id": "jp-fuk-11",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "후쿠오카",
    "cityEn": "Fukuoka",
    "isCafe": true,
    "name": {
      "ko": "오호리 파크 엔드리스 커피",
      "en": "Ohori Terrace Japanese Cafe",
      "ja": "大濠テラス 八女茶と和スイーツ",
      "es": "Cafetería Ohori Terrace",
      "zh": "大濠露台八女茶甜点馆",
      "ru": "Чайное кафе Ohori Terrace у озера"
    }
  },
  {
    "id": "jp-fuk-12",
    "countryCode": "JP",
    "provinceCode": "JP_FUKUOKA",
    "cityKo": "다자이후",
    "cityEn": "Dazaifu",
    "isCafe": true,
    "name": {
      "ko": "다자이후 구마 겐고 스타벅스",
      "en": "Starbucks Dazaifu Tenmangu Omotesando",
      "ja": "スターバックス 太宰府天満宮表参道店",
      "es": "Starbucks Arquitectura Dazaifu",
      "zh": "太宰府隈研吾木构星巴克",
      "ru": "Дизайнерский Starbucks в Дадзайфу"
    }
  },
  {
    "id": "jp-hok-01",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "삿포로",
    "cityEn": "Sapporo",
    "isCafe": false,
    "name": {
      "ko": "오도리 공원",
      "en": "Odori Park & Sapporo TV Tower",
      "ja": "大通公園・さっぽろテレビ塔",
      "es": "Parque Odori y Torre TV de Sapporo",
      "zh": "大通公园与电视塔",
      "ru": "Парк Одори и телебашня Саппоро"
    }
  },
  {
    "id": "jp-hok-02",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "오타루",
    "cityEn": "Otaru",
    "isCafe": false,
    "name": {
      "ko": "오타루 운하",
      "en": "Otaru Canal",
      "ja": "小樽運河",
      "es": "Canal de Otaru",
      "zh": "小樽运河",
      "ru": "Канал Отару"
    }
  },
  {
    "id": "jp-hok-03",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "삿포로",
    "cityEn": "Sapporo",
    "isCafe": false,
    "name": {
      "ko": "스스키노",
      "en": "Susukino District",
      "ja": "すすきの",
      "es": "Distrito de Susukino",
      "zh": "薄野不夜城",
      "ru": "Район Сусукино"
    }
  },
  {
    "id": "jp-hok-04",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "비에이",
    "cityEn": "Biei",
    "isCafe": false,
    "name": {
      "ko": "비에이 아오이이케 청의 호수",
      "en": "Shirogane Blue Pond",
      "ja": "白金 青い池",
      "es": "Estanque Azul de Biei",
      "zh": "美瑛青池",
      "ru": "Голубой пруд Сироганэ в Биэй"
    }
  },
  {
    "id": "jp-hok-05",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "후라노",
    "cityEn": "Furano",
    "isCafe": false,
    "name": {
      "ko": "후라노 팜 토미타",
      "en": "Farm Tomita Lavender Fields",
      "ja": "ファーム富田",
      "es": "Granja de Lavanda Tomita",
      "zh": "富良野富田农场",
      "ru": "Лавандовая ферма Томита"
    }
  },
  {
    "id": "jp-hok-06",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "삿포로",
    "cityEn": "Sapporo",
    "isCafe": false,
    "name": {
      "ko": "시로이 코이비토 파크",
      "en": "Shiroi Koibito Park",
      "ja": "白い恋人パーク",
      "es": "Parque Shiroi Koibito",
      "zh": "白色恋人公园",
      "ru": "Парк сладостей Сирой Койбито"
    }
  },
  {
    "id": "jp-hok-07",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "하코다테",
    "cityEn": "Hakodate",
    "isCafe": false,
    "name": {
      "ko": "하코다테산 전망대",
      "en": "Mount Hakodate Ropeway Observatory",
      "ja": "函館山展望台",
      "es": "Mirador del Monte Hakodate",
      "zh": "函馆山百万夜景展望台",
      "ru": "Смотровая площадка горы Хакодатэ"
    }
  },
  {
    "id": "jp-hok-08",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "삿포로",
    "cityEn": "Sapporo",
    "isCafe": false,
    "name": {
      "ko": "삿포로 맥주 박물관",
      "en": "Sapporo Beer Museum",
      "ja": "サッポロビール博物館",
      "es": "Museo de la Cerveza de Sapporo",
      "zh": "札幌啤酒博物馆",
      "ru": "Музей пива Саппоро"
    }
  },
  {
    "id": "jp-hok-09",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "오타루",
    "cityEn": "Otaru",
    "isCafe": true,
    "name": {
      "ko": "르타오 본점 오타루",
      "en": "LeTAO Main Store Tea Salon",
      "ja": "小樽洋菓子舗ルタオ 本店",
      "es": "Pastelería LeTAO Otaru",
      "zh": "小樽 LeTAO 双层芝士蛋糕总店",
      "ru": "Кондитерская LeTAO в Отару"
    }
  },
  {
    "id": "jp-hok-10",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "삿포로",
    "cityEn": "Sapporo",
    "isCafe": true,
    "name": {
      "ko": "록카테이 삿포로 본점 카페",
      "en": "Rokkatei Sapporo Main Store Cafe",
      "ja": "六花亭 札幌本店 喫茶室",
      "es": "Rokkatei Café Sapporo",
      "zh": "六花亭札幌本店茶室",
      "ru": "Кафе Rokkatei в Саппоро"
    }
  },
  {
    "id": "jp-hok-11",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "삿포로",
    "cityEn": "Sapporo",
    "isCafe": true,
    "name": {
      "ko": "모리히코 마루야마 본점",
      "en": "Morihico Maruyama Main Cafe",
      "ja": "森彦（MORIHICO.）本店",
      "es": "Café Morihico Maruyama",
      "zh": "森彦咖啡圆山本店",
      "ru": "Кофейня Morihico Маруяма"
    }
  },
  {
    "id": "jp-hok-12",
    "countryCode": "JP",
    "provinceCode": "JP_HOKKAIDO",
    "cityKo": "오타루",
    "cityEn": "Otaru",
    "isCafe": true,
    "name": {
      "ko": "기타카로 오타루 본관 카페",
      "en": "Kitakaro Otaru Main Bakery Cafe",
      "ja": "北菓楼 小樽本館",
      "es": "Kitakaro Otaru",
      "zh": "北菓楼小樽本馆",
      "ru": "Кондитерская Китакаро в Отару"
    }
  },
  {
    "id": "ru-msk-01",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "붉은 광장",
      "en": "Red Square",
      "ja": "赤の広場",
      "es": "Plaza Roja",
      "zh": "红场",
      "ru": "Красная площадь"
    }
  },
  {
    "id": "ru-msk-02",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "모스크바 크렘린",
      "en": "Moscow Kremlin",
      "ja": "モスクワ・クレムリン",
      "es": "Kremlin de Moscú",
      "zh": "莫斯科克里姆林宫",
      "ru": "Московский Кремль"
    }
  },
  {
    "id": "ru-msk-03",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "성 바실리 대성당",
      "en": "Saint Basil's Cathedral",
      "ja": "聖ワシリイ大聖堂",
      "es": "Catedral de San Basilio",
      "zh": "圣瓦西里大教堂",
      "ru": "Собор Василия Блаженного"
    }
  },
  {
    "id": "ru-msk-04",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "굼 백화점",
      "en": "GUM Department Store",
      "ja": "グム百貨店",
      "es": "Almacenes GUM",
      "zh": "古姆百货商场",
      "ru": "ГУМ"
    }
  },
  {
    "id": "ru-msk-05",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "볼쇼이 극장",
      "en": "Bolshoi Theatre",
      "ja": "ボリショイ劇場",
      "es": "Teatro Bolshói",
      "zh": "莫斯科大剧院",
      "ru": "Большой театр"
    }
  },
  {
    "id": "ru-msk-06",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "자모스크보레치예·남부",
    "cityEn": "Zamoskvorechye & South",
    "isCafe": false,
    "name": {
      "ko": "트레티야코프 미술관",
      "en": "Tretyakov Gallery",
      "ja": "トレチャコフ美術館",
      "es": "Galería Tretiakov",
      "zh": "特列季亚科夫画廊",
      "ru": "Третьяковская галерея"
    }
  },
  {
    "id": "ru-msk-07",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "자랴디예 공원",
      "en": "Zaryadye Park",
      "ja": "ザリャジエ公園",
      "es": "Parque Zaryadye",
      "zh": "扎里亚季耶公园",
      "ru": "Парк Зарядье"
    }
  },
  {
    "id": "ru-msk-08",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "아르바트·서부",
    "cityEn": "Arbat & West",
    "isCafe": false,
    "name": {
      "ko": "아르바트 거리",
      "en": "Arbat Street",
      "ja": "アルバート通り",
      "es": "Calle Arbat",
      "zh": "阿尔巴特街",
      "ru": "Улица Арбат"
    }
  },
  {
    "id": "ru-msk-09",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "이즈마일로보·북부",
    "cityEn": "Izmaylovo & North",
    "isCafe": false,
    "name": {
      "ko": "이즈마일로보 크렘린",
      "en": "Izmaylovo Kremlin",
      "ja": "イズマイロフのクレムリン",
      "es": "Kremlin de Izmáilovo",
      "zh": "一只蚂蚁市场克里姆林",
      "ru": "Кремль в Измайлово"
    }
  },
  {
    "id": "ru-msk-10",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "이즈마일로보·북부",
    "cityEn": "Izmaylovo & North",
    "isCafe": false,
    "name": {
      "ko": "베데엔하 공원",
      "en": "VDNKh Exhibition Park",
      "ja": "ヴェーデーエヌハー",
      "es": "Parque VDNKh",
      "zh": "全俄展览中心",
      "ru": "ВДНХ"
    }
  },
  {
    "id": "ru-msk-11",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "구세주 그리스도 대성당",
      "en": "Cathedral of Christ the Saviour",
      "ja": "救世主ハリストス大聖堂",
      "es": "Catedral de Cristo Salvador",
      "zh": "基督救世主大教堂",
      "ru": "Храм Христа Спасителя"
    }
  },
  {
    "id": "ru-msk-12",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "아르바트·서부",
    "cityEn": "Arbat & West",
    "isCafe": false,
    "name": {
      "ko": "참새 언덕",
      "en": "Sparrow Hills",
      "ja": "雀が丘",
      "es": "Colina de los Gorriones",
      "zh": "麻雀山观景台",
      "ru": "Воробьёвы горы"
    }
  },
  {
    "id": "ru-msk-13",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "아르바트·서부",
    "cityEn": "Arbat & West",
    "isCafe": false,
    "name": {
      "ko": "노보데비치 수도원",
      "en": "Novodevichy Convent",
      "ja": "ノヴォデヴィチ女子修道院",
      "es": "Convento de Novodévichi",
      "zh": "新圣女修道院",
      "ru": "Новодевичий монастырь"
    }
  },
  {
    "id": "ru-msk-14",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "모스크바 지하철 예술역",
      "en": "Moscow Metro Art Stations",
      "ja": "モスクワ地下鉄の宮殿駅",
      "es": "Estaciones de Arte del Metro",
      "zh": "莫斯科地铁艺术宫殿站",
      "ru": "Исторические станции метро"
    }
  },
  {
    "id": "ru-msk-15",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "카페 푸시킨",
      "en": "Cafe Pushkin",
      "ja": "カフェ・プーシキン",
      "es": "Café Pushkin",
      "zh": "普希金咖啡馆",
      "ru": "Кафе Пушкинъ"
    }
  },
  {
    "id": "ru-msk-16",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "아르바트·서부",
    "cityEn": "Arbat & West",
    "isCafe": false,
    "name": {
      "ko": "화이트 래빗",
      "en": "White Rabbit Restaurant",
      "ja": "ホワイト・ラビット",
      "es": "Restaurante White Rabbit",
      "zh": "白兔全景餐厅",
      "ru": "Ресторан White Rabbit"
    }
  },
  {
    "id": "ru-msk-17",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "이즈마일로보·북부",
    "cityEn": "Izmaylovo & North",
    "isCafe": false,
    "name": {
      "ko": "데포 모스크바 푸드몰",
      "en": "Depo Lesnaya Food Mall",
      "ja": "デポ・モスクワ",
      "es": "Mercado Gastronómico Depo",
      "zh": "莫斯科电车库美食广场",
      "ru": "Депо.Москва"
    }
  },
  {
    "id": "ru-msk-18",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": true,
    "name": {
      "ko": "프레스 콘셉트",
      "en": "Press Concept Cafe",
      "ja": "プレス・コンセプト",
      "es": "Press Concept Café",
      "zh": "Press Concept 精品咖啡",
      "ru": "Press Concept"
    }
  },
  {
    "id": "ru-msk-19",
    "countryCode": "RU",
    "provinceCode": "RU_MOSCOW",
    "cityKo": "트베르·크렘린",
    "cityEn": "Center & Kremlin",
    "isCafe": false,
    "name": {
      "ko": "체부레치나야",
      "en": "Cheburechnaya USSR",
      "ja": "チェブレチナヤ",
      "es": "Cheburechnaya Tradicional",
      "zh": "经典俄式炸肉饼小馆",
      "ru": "Чебуречная СССР"
    }
  },
  {
    "id": "ru-spb-01",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": false,
    "name": {
      "ko": "예르미타시 미술관",
      "en": "State Hermitage Museum",
      "ja": "エルミタージュ美術館",
      "es": "Museo del Hermitage",
      "zh": "冬宫艾尔米塔什博物馆",
      "ru": "Государственный Эрмитаж"
    }
  },
  {
    "id": "ru-spb-02",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": false,
    "name": {
      "ko": "피의 구원 사원",
      "en": "Church of the Savior on Spilled Blood",
      "ja": "血の上の救世主教会",
      "es": "Iglesia del Salvador sobre la Sangre Derramada",
      "zh": "滴血救世主教堂",
      "ru": "Храм Спаса на Крови"
    }
  },
  {
    "id": "ru-spb-03",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": false,
    "name": {
      "ko": "성 이삭 성당",
      "en": "Saint Isaac's Cathedral",
      "ja": "聖イサアク大聖堂",
      "es": "Catedral de San Isaac",
      "zh": "圣以撒大教堂",
      "ru": "Исаакиевский собор"
    }
  },
  {
    "id": "ru-spb-04",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "페테르고프·푸시킨",
    "cityEn": "Peterhof & Pushkin",
    "isCafe": false,
    "name": {
      "ko": "페테르고프 여름궁전",
      "en": "Peterhof Palace",
      "ja": "ペテルゴフ夏の宮殿",
      "es": "Palacio de Peterhof",
      "zh": "彼得霍夫夏宫",
      "ru": "Петергоф"
    }
  },
  {
    "id": "ru-spb-05",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "페테르고프·푸시킨",
    "cityEn": "Peterhof & Pushkin",
    "isCafe": false,
    "name": {
      "ko": "예카테리나 궁전",
      "en": "Catherine Palace",
      "ja": "エカテリーナ宮殿",
      "es": "Palacio de Catalina",
      "zh": "叶卡捷琳娜宫",
      "ru": "Екатерининский дворец"
    }
  },
  {
    "id": "ru-spb-06",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "페트로파블롭스크·서부",
    "cityEn": "Fortress & West",
    "isCafe": false,
    "name": {
      "ko": "페트로파블롭스크 요새",
      "en": "Peter and Paul Fortress",
      "ja": "ペトロパヴロフスク要塞",
      "es": "Fortaleza de San Pedro y San Pablo",
      "zh": "彼得保罗要塞",
      "ru": "Петропавловская крепость"
    }
  },
  {
    "id": "ru-spb-07",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": false,
    "name": {
      "ko": "카잔 대성당",
      "en": "Kazan Cathedral",
      "ja": "カザン聖堂",
      "es": "Catedral de Kazán",
      "zh": "喀山大教堂",
      "ru": "Казанский собор"
    }
  },
  {
    "id": "ru-spb-08",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": false,
    "name": {
      "ko": "네프스키 대로와 돔 크니기",
      "en": "Nevsky Prospekt & Singer House",
      "ja": "ネフスキー大通り・ドムクニーギ",
      "es": "Nevsky Prospekt y Casa Singer",
      "zh": "涅瓦大街与胜家大楼书店",
      "ru": "Невский проспект и Дом Зингера"
    }
  },
  {
    "id": "ru-spb-09",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "페트로파블롭스크·서부",
    "cityEn": "Fortress & West",
    "isCafe": false,
    "name": {
      "ko": "마린스키 극장",
      "en": "Mariinsky Theatre",
      "ja": "マリインスキー劇場",
      "es": "Teatro Mariinski",
      "zh": "马林斯基剧院",
      "ru": "Мариинский театр"
    }
  },
  {
    "id": "ru-spb-10",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": false,
    "name": {
      "ko": "문학 카페",
      "en": "Literary Cafe",
      "ja": "文学カフェ",
      "es": "Café Literario",
      "zh": "文学咖啡馆",
      "ru": "Литературное кафе"
    }
  },
  {
    "id": "ru-spb-11",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": true,
    "name": {
      "ko": "피셰치나야 1958",
      "en": "Pyshechnaya 1958 Donuts",
      "ja": "プィシェチナヤ 1958",
      "es": "Pyshechnaya 1958",
      "zh": "1958老牌俄式甜甜圈店",
      "ru": "Пышечная 1958"
    }
  },
  {
    "id": "ru-spb-12",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": true,
    "name": {
      "ko": "징게르 카페",
      "en": "Cafe Singer",
      "ja": "カフェ・ジンガー",
      "es": "Café Singer",
      "zh": "胜家二楼景观咖啡馆",
      "ru": "Кафе Зингер"
    }
  },
  {
    "id": "ru-spb-13",
    "countryCode": "RU",
    "provinceCode": "RU_SPB",
    "cityKo": "궁전광장·네프스키",
    "cityEn": "Palace Sq & Nevsky",
    "isCafe": true,
    "name": {
      "ko": "미셸 비스트로 베이커리",
      "en": "Michèle Bistro & Bakery",
      "ja": "ミシェル・ベーカリー",
      "es": "Bistró y Panadería Michèle",
      "zh": "Michèle 法式烘焙小馆",
      "ru": "Кафе-пекарня Michèle"
    }
  },
  {
    "id": "ru-vlv-01",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "독수리 전망대",
      "en": "Eagle's Nest Mount",
      "ja": "鷲の巣展望台",
      "es": "Mirador Nido de Águila",
      "zh": "鹰巢山观景台",
      "ru": "Орлиное гнездо"
    }
  },
  {
    "id": "ru-vlv-02",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "금각교",
      "en": "Zolotoy Golden Bridge",
      "ja": "黄金橋",
      "es": "Puente Dorado",
      "zh": "金角湾大桥",
      "ru": "Золотой мост"
    }
  },
  {
    "id": "ru-vlv-03",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "포키나 아르바트 거리",
      "en": "Vladivostok Arbat Street",
      "ja": "フォーキナ通り",
      "es": "Calle Arbat de Vladivostok",
      "zh": "福金娜步行街",
      "ru": "Улица Адмирала Фокина"
    }
  },
  {
    "id": "ru-vlv-04",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "블라디보스토크 역",
      "en": "Vladivostok Railway Station",
      "ja": "ウラジオストク駅",
      "es": "Estación de Vladivostok",
      "zh": "海参崴火车站",
      "ru": "Вокзал Владивосток"
    }
  },
  {
    "id": "ru-vlv-05",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "루스키·해안",
    "cityEn": "Coast & Russky Island",
    "isCafe": false,
    "name": {
      "ko": "토카렙스키 등대",
      "en": "Tokarevsky Lighthouse",
      "ja": "トカレフスキー灯台",
      "es": "Faro de Tokarevski",
      "zh": "托卡列夫灯塔",
      "ru": "Токаревский маяк"
    }
  },
  {
    "id": "ru-vlv-06",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "루스키·해안",
    "cityEn": "Coast & Russky Island",
    "isCafe": false,
    "name": {
      "ko": "루스키 섬 토비지나 곶",
      "en": "Russky Island & Cape Tobizina",
      "ja": "ルースキー島 トビジナ岬",
      "es": "Isla Russky y Cabo Tobízina",
      "zh": "俄罗斯岛托比津纳海角",
      "ru": "Остров Русский и мыс Тобизина"
    }
  },
  {
    "id": "ru-vlv-07",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "S-56 잠수함 박물관",
      "en": "Submarine S-56 Museum",
      "ja": "S-56潜水艦博物館",
      "es": "Museo Submarino S-56",
      "zh": "C-56潜水艇博物馆",
      "ru": "Подводная лодка С-56"
    }
  },
  {
    "id": "ru-vlv-08",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "블라디보스토크 요새 박물관",
      "en": "Vladivostok Fortress Museum",
      "ja": "ウラジオストク要塞博物館",
      "es": "Museo Fortaleza de Vladivostok",
      "zh": "海参崴要塞博物馆",
      "ru": "Владивостокская крепость"
    }
  },
  {
    "id": "ru-vlv-09",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "해양공원 산책로",
      "en": "Sportivnaya Seafront Promenade",
      "ja": "スポーツ湾海岸遊歩道",
      "es": "Paseo Marítimo Sportivnaya",
      "zh": "海滨公园长廊",
      "ru": "Спортивная набережная"
    }
  },
  {
    "id": "ru-vlv-10",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "루스키·해안",
    "cityEn": "Coast & Russky Island",
    "isCafe": false,
    "name": {
      "ko": "마린스키 극장 연해주 분관",
      "en": "Mariinsky Theatre Primorsky Stage",
      "ja": "マリインスキー劇場 沿海州分館",
      "es": "Teatro Mariinski Primorie",
      "zh": "马林斯基剧院滨海分院",
      "ru": "Приморская сцена Мариинского театра"
    }
  },
  {
    "id": "ru-vlv-11",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "루스키·해안",
    "cityEn": "Coast & Russky Island",
    "isCafe": false,
    "name": {
      "ko": "유리 해변",
      "en": "Glass Beach",
      "ja": "ガラスビーチ",
      "es": "Playa de Cristal",
      "zh": "玻璃海滩",
      "ru": "Стеклянная бухта"
    }
  },
  {
    "id": "ru-vlv-12",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "주마 킹크랩 레스토랑",
      "en": "Zuma Seafood Restaurant",
      "ja": "ズマ・シーフード",
      "es": "Restaurante Zuma",
      "zh": "Zuma 帝王蟹海鲜餐厅",
      "ru": "Ресторан Zuma"
    }
  },
  {
    "id": "ru-vlv-13",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "수프라 조지아 레스토랑",
      "en": "Supra Georgian House",
      "ja": "スプラ・ジョージア料理",
      "es": "Restaurante Georgiano Supra",
      "zh": "Supra 格鲁吉亚餐厅",
      "ru": "Супра"
    }
  },
  {
    "id": "ru-vlv-14",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "구젠",
      "en": "Guzen Buryat Cafe",
      "ja": "グゼン",
      "es": "Guzen Cocina Buriata",
      "zh": "Guzen 俄蒙风味小馆",
      "ru": "Гузэн"
    }
  },
  {
    "id": "ru-vlv-15",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": true,
    "name": {
      "ko": "에클레어 스튜디오",
      "en": "Eclair Confectionery Studio",
      "ja": "エクレール・スタジオ",
      "es": "Estudio de Éclairs",
      "zh": "泡芙甜品工坊",
      "ru": "Эклерная"
    }
  },
  {
    "id": "ru-vlv-16",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": true,
    "name": {
      "ko": "스튜디오 커피",
      "en": "Studio Coffee & Bistro",
      "ja": "スタジオ・コーヒー",
      "es": "Studio Coffee Bistro",
      "zh": "Studio 复古咖啡酒馆",
      "ru": "Studio"
    }
  },
  {
    "id": "ru-vlv-17",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": true,
    "name": {
      "ko": "파이러츠 커피",
      "en": "Pirate Coffee Roasters",
      "ja": "パイレーツ・コーヒー",
      "es": "Pirate Coffee",
      "zh": "海盗精品咖啡",
      "ru": "Пиратский кофе"
    }
  },
  {
    "id": "ru-vlv-18",
    "countryCode": "RU",
    "provinceCode": "RU_VLADIVOSTOK",
    "cityKo": "금각만·시내",
    "cityEn": "Center & Golden Horn",
    "isCafe": false,
    "name": {
      "ko": "밀리온카 미식 골목",
      "en": "Millionka Historic Food Quarter",
      "ja": "ミリオンカ美食路地",
      "es": "Barrio Gastronómico Millionka",
      "zh": "百万庄历史美食街区",
      "ru": "Миллионка"
    }
  },
  {
    "id": "ru-irk-01",
    "countryCode": "RU",
    "provinceCode": "RU_IRKUTSK",
    "cityKo": "올혼섬·바이칼",
    "cityEn": "Olkhon & Baikal",
    "isCafe": false,
    "name": {
      "ko": "알혼섬 샤먼 바위",
      "en": "Olkhon Island Shaman Rock",
      "ja": "オリホン島 シャーマンロック",
      "es": "Roca del Chamán en Oljón",
      "zh": "奥利洪岛萨满岩",
      "ru": "Скала Шаманка на Ольхоне"
    }
  },
  {
    "id": "ru-irk-02",
    "countryCode": "RU",
    "provinceCode": "RU_IRKUTSK",
    "cityKo": "올혼섬·바이칼",
    "cityEn": "Olkhon & Baikal",
    "isCafe": false,
    "name": {
      "ko": "호보이 곶",
      "en": "Cape Khoboy",
      "ja": "ホボイ岬",
      "es": "Cabo Jobói",
      "zh": "合波角",
      "ru": "Мыс Хобой"
    }
  },
  {
    "id": "ru-irk-03",
    "countryCode": "RU",
    "provinceCode": "RU_IRKUTSK",
    "cityKo": "리스트뱐카·바이칼",
    "cityEn": "Listvyanka & Baikal",
    "isCafe": false,
    "name": {
      "ko": "리스트뱐카 바이칼 박물관",
      "en": "Listvyanka & Baikal Museum",
      "ja": "リストヴャンカ バイカル博物館",
      "es": "Museo del Baikal en Listvyanka",
      "zh": "利斯特维扬卡贝加尔湖博物馆",
      "ru": "Байкальский музей в Листвянке"
    }
  },
  {
    "id": "ru-irk-04",
    "countryCode": "RU",
    "provinceCode": "RU_IRKUTSK",
    "cityKo": "리스트뱐카·바이칼",
    "cityEn": "Listvyanka & Baikal",
    "isCafe": false,
    "name": {
      "ko": "리스트뱐카 오물 어시장",
      "en": "Listvyanka Omul Fish Market",
      "ja": "リストヴャンカ オムリ魚市場",
      "es": "Mercado de Pescado Omul",
      "zh": "利斯特维扬卡鱼市美食坊",
      "ru": "Рыбный рынок Листвянки"
    }
  },
  {
    "id": "ru-irk-05",
    "countryCode": "RU",
    "provinceCode": "RU_IRKUTSK",
    "cityKo": "리스트뱐카·바이칼",
    "cityEn": "Listvyanka & Baikal",
    "isCafe": false,
    "name": {
      "ko": "환바이칼 열차",
      "en": "Circum-Baikal Railway",
      "ja": "環バイカル鉄道",
      "es": "Ferrocarril Circumbaikaliano",
      "zh": "环贝加尔湖观光列车",
      "ru": "Кругобайкальская железная дорога"
    }
  },
  {
    "id": "ru-irk-06",
    "countryCode": "RU",
    "provinceCode": "RU_IRKUTSK",
    "cityKo": "이르쿠츠크 시내",
    "cityEn": "Irkutsk City",
    "isCafe": false,
    "name": {
      "ko": "이르쿠츠크 카잔 성당",
      "en": "Irkutsk Kazan Cathedral",
      "ja": "イルクーツク カザン聖堂",
      "es": "Catedral de Kazán de Irkutsk",
      "zh": "伊尔库茨克喀山大教堂",
      "ru": "Казанская церковь в Иркутске"
    }
  },
  {
    "id": "ru-irk-07",
    "countryCode": "RU",
    "provinceCode": "RU_IRKUTSK",
    "cityKo": "이르쿠츠크 시내",
    "cityEn": "Irkutsk City",
    "isCafe": true,
    "name": {
      "ko": "이르쿠츠크 130 지구 카페거리",
      "en": "130 Kvartal Historic Cafe Quarter",
      "ja": "130番街カフェエリア",
      "es": "Barrio Histórico 130 Kvartal",
      "zh": "伊尔库茨克130风情美食街区",
      "ru": "130-й квартал"
    }
  },
  {
    "id": "ru-irk-08",
    "countryCode": "RU",
    "provinceCode": "RU_IRKUTSK",
    "cityKo": "이르쿠츠크 시내",
    "cityEn": "Irkutsk City",
    "isCafe": false,
    "name": {
      "ko": "즈나멘스키 수도원",
      "en": "Znamensky Monastery",
      "ja": "ズナメンスキー修道院",
      "es": "Monasterio Znamensky",
      "zh": "兹纳缅斯基修道院",
      "ru": "Знаменский монастырь"
    }
  }
];

SEARCH_INDEX_PLACES.push(
  {
    id: 'ru-irk-16', countryCode: 'RU', provinceCode: 'RU_IRKUTSK',
    cityKo: '이르쿠츠크 시내', cityEn: 'Irkutsk City', isCafe: false,
    name: { ko: '앙가라강 제방 산책로', en: 'Angara River Embankment', ja: 'アンガラ川河岸遊歩道', es: 'Paseo del río Angara', zh: '安加拉河滨河步道', ru: 'Набережная Ангары' },
  },
  {
    id: 'ru-irk-17', countryCode: 'RU', provinceCode: 'RU_IRKUTSK',
    cityKo: '리스트뱐카', cityEn: 'Listvyanka', isCafe: false,
    name: { ko: '체르스키 전망대', en: 'Chersky Stone Viewpoint', ja: 'チェルスキー展望台', es: 'Mirador de la Piedra Cherski', zh: '切尔斯基观景台', ru: 'Смотровая площадка Камень Черского' },
  },
  {
    id: 'ru-irk-18', countryCode: 'RU', provinceCode: 'RU_IRKUTSK',
    cityKo: '이르쿠츠크 시내', cityEn: 'Irkutsk City', isCafe: false,
    name: { ko: '이르쿠츠크 중앙시장', en: 'Irkutsk Central Market', ja: 'イルクーツク中央市場', es: 'Mercado Central de Irkutsk', zh: '伊尔库茨克中央市场', ru: 'Центральный рынок Иркутска' },
  },
  {
    id: 'ru-irk-19', countryCode: 'RU', provinceCode: 'RU_IRKUTSK',
    cityKo: '리스트뱐카', cityEn: 'Listvyanka', isCafe: false,
    name: { ko: '리스트뱐카 성 니콜라이 교회', en: 'St. Nicholas Church, Listvyanka', ja: 'リストヴャンカの聖ニコライ教会', es: 'Iglesia de San Nicolás de Listvianka', zh: '利斯特维扬卡圣尼古拉教堂', ru: 'Никольская церковь в Листвянке' },
  },
);
