export interface KrLandmarkMedia {
  wikiTitle?: string;
  photoUrl?: string;
}

/**
 * Verified Wikimedia Commons / Wikipedia HTTPS image URLs and English Wikipedia titles
 * for major South Korea (KR) landmarks across Seoul, Busan, Jeju, Gyeongju, Gangwon,
 * Incheon, Gyeonggi, Chungcheong, Jeolla, and Gyeongsang.
 *
 * Stored as an additive lookup by place ID so existing KR place copy, coordinates,
 * and external map/review links remain untouched.
 */
export const KR_LANDMARK_WIKIMEDIA_MAP: Record<string, KrLandmarkMedia> = {
  // Seoul
  'sl-007': {
    wikiTitle: 'Gyeongbokgung',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/%EA%B4%91%ED%99%94%EB%AC%B8_%EC%9B%94%EB%8C%80.jpg/960px-%EA%B4%91%ED%99%94%EB%AC%B8_%EC%9B%94%EB%8C%80.jpg',
  },
  'sl-008': {
    wikiTitle: 'Bukchon Hanok Village',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Bukchon_Hanok_Village_01.jpg/960px-Bukchon_Hanok_Village_01.jpg',
  },
  'sl-007b': {
    wikiTitle: 'Gwanghwamun Square',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Nightview_of_the_Gwanghwamun_Square_2024.jpg/960px-Nightview_of_the_Gwanghwamun_Square_2024.jpg',
  },
  'sl-015': {
    wikiTitle: 'Ikseon-dong',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/View_of_Ikseon-dong_from_National_Tax_Service_Jongno_District_Office.jpg/960px-View_of_Ikseon-dong_from_National_Tax_Service_Jongno_District_Office.jpg',
  },
  'sl-016': {
    wikiTitle: 'Gwangjang Market',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Gwangjang_Market%2C_Seoul_01.jpg/960px-Gwangjang_Market%2C_Seoul_01.jpg',
  },
  'sl-009': {
    wikiTitle: 'Changdeokgung',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/%EC%B0%BD%EB%8D%95%EA%B6%81_%EC%A0%84%EA%B2%BD_%282012%29.jpg/960px-%EC%B0%BD%EB%8D%95%EA%B6%81_%EC%A0%84%EA%B2%BD_%282012%29.jpg',
  },
  'sl-010': {
    wikiTitle: 'Tongin Market',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/40/Tongin_Market_2018-06-17-18-28-59.jpg',
  },
  'sl-013': {
    wikiTitle: 'Myeongdong',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/%EB%AA%85%EB%8F%998%EA%B8%B8_%EA%B1%B0%EB%A6%AC_%282020.03%29.jpg/960px-%EB%AA%85%EB%8F%998%EA%B8%B8_%EA%B1%B0%EB%A6%AC_%282020.03%29.jpg',
  },
  'sl-012': {
    wikiTitle: 'Namsan Seoul Tower',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/en/a/a6/NamsanTower_%28Cropped%29.jpeg',
  },
  'sl-012c': {
    wikiTitle: 'Dongdaemun Design Plaza',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/8f/Dongdaemun_Design_Plaza_at_night%2C_Seoul%2C_Korea.jpg/960px-Dongdaemun_Design_Plaza_at_night%2C_Seoul%2C_Korea.jpg',
  },
  'sl-014': {
    wikiTitle: 'Namdaemun Market',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1e/%EB%82%A8%EB%8C%80%EB%AC%B8_%EC%A4%91%EC%95%99%EB%A1%9C%EC%9D%98_%EC%9D%B4%EB%8F%99%EC%8B%9D_%EB%85%B8%EC%A0%90.jpg',
  },
  'sl-017': {
    wikiTitle: 'Cheonggyecheon',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Cheonggyecheon_stream_at_sunrise_with_trees_in_Seoul.jpg/960px-Cheonggyecheon_stream_at_sunrise_with_trees_in_Seoul.jpg',
  },
  'sl-013b': {
    wikiTitle: 'Myeongdong Cathedral',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Myeongdong_Cathedral_01_%28cropped%29.jpg/960px-Myeongdong_Cathedral_01_%28cropped%29.jpg',
  },
  'sl-001': {
    wikiTitle: 'Itaewon',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Itaewon_2.jpg/960px-Itaewon_2.jpg',
  },
  'sl-005': {
    wikiTitle: 'National Museum of Korea',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/National_Museum_of_Korea%2C_Seoul_%282%29_%2840236586235%29.jpg/960px-National_Museum_of_Korea%2C_Seoul_%282%29_%2840236586235%29.jpg',
  },
  'sl-006': {
    wikiTitle: 'Leeum, Samsung Museum of Art',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Leeum%2C_Samsung_Museum_of_Art.jpg/960px-Leeum%2C_Samsung_Museum_of_Art.jpg',
  },
  'sl-019': {
    wikiTitle: 'Seoul Forest',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f5/SeoulForest.jpg',
  },
  'sl-020': {
    wikiTitle: 'Lotte World Tower',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/28/Lotte_World_Tower_day_view_10.jpg/960px-Lotte_World_Tower_day_view_10.jpg',
  },
  'sl-021': {
    wikiTitle: 'Lotte World',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/be/Lotte_World_day_view_4_%28cropped%29.jpg/960px-Lotte_World_day_view_4_%28cropped%29.jpg',
  },
  'sl-021b': {
    wikiTitle: 'Seokchon Lake',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Lotte_World_day_view_10.jpg/960px-Lotte_World_day_view_10.jpg',
  },
  'sl-022': {
    wikiTitle: 'Starfield COEX Mall',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Starfield_Library.jpg/960px-Starfield_Library.jpg',
  },
  'sl-027': {
    wikiTitle: 'Yeouido Park',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/%ED%95%9C%EA%B0%95%EC%97%AC%EC%9D%98%EB%8F%84%EA%B3%B5%EC%9B%90_%EA%B4%91%EC%9E%A5_2025.jpg/960px-%ED%95%9C%EA%B0%95%EC%97%AC%EC%9D%98%EB%8F%84%EA%B3%B5%EC%9B%90_%EA%B4%91%EC%9E%A5_2025.jpg',
  },
  'sl-024': {
    wikiTitle: 'Hongdae, Seoul',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Street_hongdae_Seoul.jpg/960px-Street_hongdae_Seoul.jpg',
  },
  'sl-028': {
    wikiTitle: 'Banpo Bridge',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/2011%EB%85%84_11%EC%9B%94_%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD_%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C_%EB%AA%85%EC%86%8C_%28Seoul_best_attractions%29_%EB%8B%AC%EB%B9%9B%EB%AC%B4%EC%A7%80%EA%B0%9C%EB%B6%84%EC%88%981.jpg/960px-2011%EB%85%84_11%EC%9B%94_%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD_%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C_%EB%AA%85%EC%86%8C_%28Seoul_best_attractions%29_%EB%8B%AC%EB%B9%9B%EB%AC%B4%EC%A7%80%EA%B0%9C%EB%B6%84%EC%88%981.jpg',
  },

  // Incheon & Gyeonggi
  'ic-002': {
    wikiTitle: 'Songdo Central Park',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Songdo_Central_Park_in_2021.jpg/960px-Songdo_Central_Park_in_2021.jpg',
  },
  'ic-003': {
    wikiTitle: 'Incheon Chinatown',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Chinatown%2C_incheon_20230430_002.jpg/960px-Chinatown%2C_incheon_20230430_002.jpg',
  },
  'ic-004': {
    wikiTitle: 'Wolmido',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Walmido_promenade.jpg/960px-Walmido_promenade.jpg',
  },
  'gg-001': {
    wikiTitle: 'Hwaseong Fortress',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Hwaseong_Fortress%2C_Suwon%2C_Gyeonggi-do%2C_Republic_of_Korea_%282%29.jpg/960px-Hwaseong_Fortress%2C_Suwon%2C_Gyeonggi-do%2C_Republic_of_Korea_%282%29.jpg',
  },
  'gg-002': {
    wikiTitle: 'Everland',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/T_Express_Everland_Resort.jpg/960px-T_Express_Everland_Resort.jpg',
  },
  'gg-003': {
    wikiTitle: 'Korean Folk Village',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Farmer_dance.jpg',
  },
  'gg-009': {
    wikiTitle: 'Garden of Morning Calm',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Lake_in_the_Garden_of_Morning_Calm.jpg/960px-Lake_in_the_Garden_of_Morning_Calm.jpg',
  },

  // Gangwon
  'gw-001': {
    wikiTitle: 'Gyeongpo Beach',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Gyeongpodae_Pavilion_Gangneung.JPG/960px-Gyeongpodae_Pavilion_Gangneung.JPG',
  },
  'gw-004': {
    wikiTitle: 'Seoraksan',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Dinosaur_Ridge_of_Seoraksan.jpg/960px-Dinosaur_Ridge_of_Seoraksan.jpg',
  },
  'gw-005b': {
    wikiTitle: 'Naksansa',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Korea-Naksansa_2215-07_grounds.JPG/960px-Korea-Naksansa_2215-07_grounds.JPG',
  },
  'gw-006': {
    wikiTitle: 'Namiseom',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Nami_Island.JPG',
  },
  'gw-007': {
    wikiTitle: 'Daegwallyeong',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Daegwallyeong_sheep_farm2.jpg/960px-Daegwallyeong_sheep_farm2.jpg',
  },
  'gw-008b': {
    wikiTitle: 'Museum SAN',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Museum_SAN.tif/lossy-page1-960px-Museum_SAN.tif.jpg',
  },

  // Chungcheong & Daejeon
  'cn-002': {
    wikiTitle: 'Haemieupseong',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Korea_Haemieup_Wall_01_%2814238205293%29_%28cropped%29.jpg/960px-Korea_Haemieup_Wall_01_%2814238205293%29_%28cropped%29.jpg',
  },
  'cn-005c': {
    wikiTitle: 'Chollipo Arboretum',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/6c/%EC%B2%9C%EB%A6%AC%ED%8F%AC%EC%88%98%EB%AA%A9%EC%9B%90.jpg',
  },
  'cb-001': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Korea-Danyang-Dodamsambong_3087-07.JPG/960px-Korea-Danyang-Dodamsambong_3087-07.JPG',
  },
  'dj-003': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/%EC%97%91%EC%8A%A4%ED%8F%AC%EA%B3%BC%ED%95%99%EA%B3%B5%EC%9B%90_%EC%A0%84%EA%B2%BD_%EC%8A%A4%EB%A7%88%ED%8A%B8%EC%8B%9C%ED%8B%B0.png/960px-%EC%97%91%EC%8A%A4%ED%8F%AC%EA%B3%BC%ED%95%99%EA%B3%B5%EC%9B%90_%EC%A0%84%EA%B2%BD_%EC%8A%A4%EB%A7%88%ED%8A%B8%EC%8B%9C%ED%8B%B0.png',
  },

  // Busan
  'bs-001': {
    wikiTitle: 'Haeundae Beach',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Haeundae_Beach_May_2024.jpg/960px-Haeundae_Beach_May_2024.jpg',
  },
  'bs-002': {
    wikiTitle: 'Gwangalli Beach',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Gwangalli_Beach.jpg/960px-Gwangalli_Beach.jpg',
  },
  'bs-003': {
    wikiTitle: 'Haedong Yonggungsa',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/%ED%95%B4%EB%8F%99%EC%9A%A9%EA%B6%81%EC%82%AC_%EC%82%AC%EC%B0%B0_%EC%A0%84%EA%B2%BD.jpg/960px-%ED%95%B4%EB%8F%99%EC%9A%A9%EA%B6%81%EC%82%AC_%EC%82%AC%EC%B0%B0_%EC%A0%84%EA%B2%BD.jpg',
  },
  'bs-004': {
    wikiTitle: 'Gamcheon Culture Village',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Gamcheon_Houses%2C_2024.jpg/960px-Gamcheon_Houses%2C_2024.jpg',
  },
  'bs-004b': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Huinnyeoul_culture_village%2C_Busan_on_October_25th%2C_2019.jpg/960px-Huinnyeoul_culture_village%2C_Busan_on_October_25th%2C_2019.jpg',
  },
  'bs-006': {
    wikiTitle: 'Jagalchi Market',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Jagalchi_Market_20200523_019.jpg/960px-Jagalchi_Market_20200523_019.jpg',
  },
  'bs-007': {
    wikiTitle: 'Taejongdae',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Korea-Busan-Taejongdae-03.jpg/960px-Korea-Busan-Taejongdae-03.jpg',
  },

  // Ulsan & Gyeongbuk (Gyeongju, Andong, Ulleungdo, Dokdo)
  'us-001': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/KU-Dwa2.jpg/960px-KU-Dwa2.jpg',
  },
  'us-002': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Ganjeolgot%2C_Ulsan_on_August_16th%2C_2018.jpg/960px-Ganjeolgot%2C_Ulsan_on_August_16th%2C_2018.jpg',
  },
  'us-003': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Taehwa_River.jpg/960px-Taehwa_River.jpg',
  },
  'gb-001': {
    wikiTitle: 'Daereungwon',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Gyeongju_-_King_Tomb_Park_-_panoramio.jpg/960px-Gyeongju_-_King_Tomb_Park_-_panoramio.jpg',
  },
  'gb-001b': {
    wikiTitle: 'Cheomseongdae',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Cheomseongdae_Observatory_under_blue_sky_in_Gyeongju_South_Korea.jpg/960px-Cheomseongdae_Observatory_under_blue_sky_in_Gyeongju_South_Korea.jpg',
  },
  'gb-001c': {
    wikiTitle: 'Donggung Palace and Wolji Pond',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Water_reflection_of_Donggung_Palace_in_Wolji_Pond_at_blue_hour_in_Gyeongju_South_Korea.jpg/960px-Water_reflection_of_Donggung_Palace_in_Wolji_Pond_at_blue_hour_in_Gyeongju_South_Korea.jpg',
  },
  'gb-001d': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Woljeonggyo_Bridge_and_stone_steps_on_the_bank_at_golden_hour_in_Gyeongju_South_Korea.jpg/960px-Woljeonggyo_Bridge_and_stone_steps_on_the_bank_at_golden_hour_in_Gyeongju_South_Korea.jpg',
  },
  'gb-003': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Hwanglidangil_Flea_Market.jpg/960px-Hwanglidangil_Flea_Market.jpg',
  },
  'gb-002': {
    wikiTitle: 'Bulguksa',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Lotus_Flower_Bridge_and_Seven_Treasure_Bridge_at_Bulguksa_in_Gyeongju%2C_Korea.jpg/960px-Lotus_Flower_Bridge_and_Seven_Treasure_Bridge_at_Bulguksa_in_Gyeongju%2C_Korea.jpg',
  },
  'gb-002b': {
    wikiTitle: 'Seokguram',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Front_view_of_Seokguram_from_front_chamber.jpg/960px-Front_view_of_Seokguram_from_front_chamber.jpg',
  },
  'gb-003b': {
    wikiTitle: 'Yangdong Folk Village',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Yangdong_Village_02.jpg/960px-Yangdong_Village_02.jpg',
  },
  'gb-003c': {
    wikiTitle: 'Gyeongju World',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Gyeongju_World.jpg/960px-Gyeongju_World.jpg',
  },
  'gb-006': {
    wikiTitle: 'Homigot',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Homigot_Lighthouse_from_New_Millennium_Memorial_Hall.jpg/960px-Homigot_Lighthouse_from_New_Millennium_Memorial_Hall.jpg',
  },
  'gb-004': {
    wikiTitle: 'Hahoe Folk Village',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Hahoe_Folk_Village_02.jpg/960px-Hahoe_Folk_Village_02.jpg',
  },
  'gb-007b': {
    wikiTitle: 'Ulleungdo',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Ulleung_island_from_above.jpg',
  },
  'gb-007c': {
    wikiTitle: 'Liancourt Rocks',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Dokdo_Photo.jpg',
  },

  // Gyeongnam, Jeolla & Gwangju
  'gn-003': {
    wikiTitle: 'Oedo',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Korea-Geoje-Oedo_4073-06.JPG/960px-Korea-Geoje-Oedo_4073-06.JPG',
  },
  'gn-004': {
    wikiTitle: 'Namhae German Village',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/German_Village_in_South_Korea_03.jpg/960px-German_Village_in_South_Korea_03.jpg',
  },
  'gn-005': {
    wikiTitle: 'Jinjuseong',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Jinjuseong_Fortress_02_-_Gongbukmun_Gate.jpg/960px-Jinjuseong_Fortress_02_-_Gongbukmun_Gate.jpg',
  },
  'gn-006b': {
    wikiTitle: 'Tongdosa',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Korea-Tongdosa-01.jpg/960px-Korea-Tongdosa-01.jpg',
  },
  'jb-001': {
    wikiTitle: 'Jeonju Hanok Village',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/%EC%A0%84%EC%A3%BC%ED%95%9C%EC%98%A5%EB%A7%88%EC%9D%84_%EC%A0%84%EA%B2%BD.JPG/960px-%EC%A0%84%EC%A3%BC%ED%95%9C%EC%98%A5%EB%A7%88%EC%9D%84_%EC%A0%84%EA%B2%BD.JPG',
  },
  'jb-006': {
    wikiTitle: 'Naejangsan',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Najaengsan.JPG/960px-Najaengsan.JPG',
  },
  'jb-005': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Korea-Nawon-Kwanghanlu2.jpg/960px-Korea-Nawon-Kwanghanlu2.jpg',
  },
  'jb-005b': {
    wikiTitle: 'Maisan',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Maisan.jpg/960px-Maisan.jpg',
  },
  'jn-001b': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Yeosu_Odongdo_20180929_002.jpg/960px-Yeosu_Odongdo_20180929_002.jpg',
  },
  'jn-002b': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/The_Namhae_sea_through_the_Temple_of_Hyangiram_20091205.JPG/960px-The_Namhae_sea_through_the_Temple_of_Hyangiram_20091205.JPG',
  },
  'jn-003b': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/20181231_Suncheon_Bay_002.jpg/960px-20181231_Suncheon_Bay_002.jpg',
  },
  'jn-005': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Damyang_Jungnogwon_%281%29.jpg/960px-Damyang_Jungnogwon_%281%29.jpg',
  },
  'jn-006': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/%EB%8C%80%ED%95%9C%EB%8B%A4%EC%9B%90_%EC%B0%A8%EB%B0%AD.JPG/960px-%EB%8C%80%ED%95%9C%EB%8B%A4%EC%9B%90_%EC%B0%A8%EB%B0%AD.JPG',
  },
  'gj-001': {
    wikiTitle: 'Asia Culture Center',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/84/Asia_culture_center_Gwangju_metropolitan_city_20190521_083502.jpg/960px-Asia_culture_center_Gwangju_metropolitan_city_20190521_083502.jpg',
  },
  'gj-003': {
    wikiTitle: 'Mudeungsan',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Mt_Mudeungsan_-_panoramio.jpg/960px-Mt_Mudeungsan_-_panoramio.jpg',
  },

  // Jeju
  'jj-001': {
    wikiTitle: 'Seongsan Ilchulbong',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Seongsan_Ilchulbong_from_the_air.jpg/960px-Seongsan_Ilchulbong_from_the_air.jpg',
  },
  'jj-003': {
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/%EC%A0%9C%EC%A3%BC%EB%8F%84_%EC%84%AD%EC%A7%80%EC%BD%94%EC%A7%80.jpeg',
  },
  'jj-004': {
    wikiTitle: 'Hamdeok Beach',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Hamdeok_Beach_May_2026_04.jpg/960px-Hamdeok_Beach_May_2026_04.jpg',
  },
  'jj-004c': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Bijarim_Forest.jpg/960px-Bijarim_Forest.jpg',
  },
  'jj-008': {
    wikiTitle: 'Hyeopjae Beach',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Hyeopjae.jpg/960px-Hyeopjae.jpg',
  },
  'jj-010': {
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/%EC%A0%9C%EC%A3%BC_%EC%9A%A9%EB%A8%B8%EB%A6%AC%ED%95%B4%EC%95%88_%28Jeju_Yongmeori_Coast%29.jpg/960px-%EC%A0%9C%EC%A3%BC_%EC%9A%A9%EB%A8%B8%EB%A6%AC%ED%95%B4%EC%95%88_%28Jeju_Yongmeori_Coast%29.jpg',
  },
  'jj-007b': {
    wikiTitle: 'Cheonjiyeon Waterfall',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Korea-Jeju-Cheonjiyeon_Waterfall-01.jpg/960px-Korea-Jeju-Cheonjiyeon_Waterfall-01.jpg',
  },
  'jj-006': {
    wikiTitle: 'Hallasan',
    photoUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Hallasan_Above.jpg/960px-Hallasan_Above.jpg',
  },
};
