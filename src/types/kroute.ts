export type LanguageCode = 'ko' | 'en' | 'ja' | 'es' | 'zh' | 'ru';

export type LocalizedText = Record<LanguageCode, string>;

export type CountryCode = 'KR' | 'RU' | 'JP' | 'SG' | 'HK' | 'MO';
export type TabName = 'explore' | 'route' | 'share';
export type ExploreStage = 'overview' | 'city';
export type MapProvider = 'naver' | 'kakao' | 'google' | 'osm' | 'yandex' | 'apple';

export interface CuratedRouteDaySpec {
  placeIds: string[];
}

export interface CuratedRoute {
  id: string;
  countryCode?: CountryCode;
  regionKey: string;
  regionLabel: LocalizedText;
  durationLabel: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  days: CuratedRouteDaySpec[];
}

export interface GeoBounds {
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
}

export interface Place {
  id: string;
  countryCode?: CountryCode;
  provinceCode: string;
  cityCode: string;
  cityKo: string;
  cityEn: string;
  nameKo: string;
  nameEn: string;
  wikiTitle?: string;
  category: LocalizedText;
  highlight: LocalizedText;
  description?: LocalizedText;
  highlights?: LocalizedText;
  access?: LocalizedText;
  address: string;
  addressEn: string;
  hours: string;
  price: string;
  admission?: string;
  transit?: string;
  localTip?: LocalizedText | string;
  durationMinutes: number;
  photos: string[];
  lat: number;
  lng: number;
  // Legacy & map compatibility aliases synchronized with provinceCode/cityCode/nameKo/nameEn
  city: string;
  district: string;
  searchQuery: string;
  searchQueryEn: string;
  name: LocalizedText;
  hubIndex: number;
  placeIndex: number;
}

export type PlaceItem = Place;

export interface RouteSegment {
  fromPlaceId: string;
  toPlaceId: string;
  distanceKm: number;
  durationMinutes: number;
  isIntercity: boolean;
}

export interface HubItem {
  id: string;
  name: LocalizedText;
  index: number;
}

export interface ProvinceItem {
  id: string;
  countryCode?: CountryCode;
  name: LocalizedText;
  pinLat: number;
  pinLng: number;
  hubs: HubItem[];
}

export interface RouteStop {
  placeId: string;
  note: string;
}

export interface RouteDay {
  id: string;
  stops: RouteStop[];
}

export interface PersistedPlannerState {
  lang: LanguageCode;
  country?: CountryCode;
  days: RouteDay[];
  savedIds: string[];
  activeDayIdx: number;
  nextDayId: number;
  tripStartDate: string;
}

export interface CopyDictionary {
  appTitle: string;
  brandSubtitle: string;
  language: string;
  mainNav: string;
  overviewTitle: string;
  overviewSub: string;
  overviewTitleRussia: string;
  overviewSubRussia: string;
  listView: string;
  hideList: string;
  addDaysMore: string;
  addDaysLabel: string;
  addDaysButton: string;
  routeSearchTitle: string;
  routeSearchPlaceholder: string;
  searchNoResults: string;
  koreaMap: string;
  russiaMap: string;
  step1: string;
  step1Help: string;
  province: string;
  step2: string;
  savedTitle: string;
  savedHelp: string;
  explore: string;
  route: string;
  saved: string;
  share: string;
  all: string;
  verified: string;
  details: string;
  detailsShort: string;
  addToDay: string;
  addedToDay: string;
  dayAdded: string;
  dayRemoved: string;
  addDay: string;
  maxDays: string;
  deleteDayLabel: string;
  confirmDeleteDay: string;
  dayDeleted: string;
  add: string;
  added: string;
  alreadyAdded: string;
  placeAdded: string;
  placeRemoved: string;
  savedAdded: string;
  savedRemoved: string;
  saveDone: string;
  unsaveDone: string;
  routeEmpty: string;
  routeEmptyHelp: string;
  noPlaces: string;
  noPlacesHelp: string;
  savedEmpty: string;
  savedEmptyHelp: string;
  goExplore: string;
  note: string;
  external: string;
  quickNote: string;
  addNow: string;
  remove: string;
  moveUp: string;
  moveDown: string;
  address: string;
  copyAddress: string;
  addressCopied: string;
  hours: string;
  price: string;
  duration: string;
  durationApprox: string;
  source: string;
  placeData: string;
  naver: string;
  kakao: string;
  google: string;
  osm: string;
  yandex: string;
  apple: string;
  routeMapTitle: string;
  miniMapTitle: string;
  addToCalendar: string;
  calendarModalTitle: string;
  calendarModalSub: string;
  tripStartDate: string;
  exportScope: string;
  currentDayOnly: string;
  allDaysExport: string;
  calendarStopsPreview: string;
  exportIcsButton: string;
  openGoogleCalendar: string;
  calendarExportDone: string;
  calendarEmptyToast: string;
  calendarModalHint: string;
  calendarMemoPrefix: string;
  calendarCategoryPrefix: string;
  optimizeRoute: string;
  undoOptimize: string;
  routeOptimized: string;
  routeAlreadyOptimal: string;
  routeUndone: string;
  travelEstimate: string;
  routeSummaryTotal: string;
  hourUnit: string;
  minUnit: string;
  appInfoButton: string;
  appInfoTitle: string;
  appInfoSubtitle: string;
  privacyTitle: string;
  privacyBody: string;
  attributionTitle: string;
  attributionBody: string;
  backupTitle: string;
  backupHelp: string;
  backupDownload: string;
  backupRestore: string;
  backupExportSuccess: string;
  backupRestoreSuccess: string;
  backupRestoreError: string;
  appVersionLabel: string;
  pwaInstallButton: string;
  pwaInstallIosButton: string;
  pwaInstallIosHint: string;
  copyShareCode: string;
  shareCodeCopied: string;
  shareCodeEmptyToast: string;
  shareTabTitle: string;
  shareTabSubtitle: string;
  friendCodeTitle: string;
  friendCodeHelp: string;
  friendCodePlaceholder: string;
  friendCodeLoadButton: string;
  friendCodePasteLoadButton: string;
  friendCodeInvalid: string;
  friendCodePreviewTitle: string;
  friendCodeReplaceButton: string;
  friendCodeAppendButton: string;
  friendCodeAppliedToast: string;
  curatedRoutesTitle: string;
  curatedRoutesSubtitle: string;
  applyCuratedRoute: string;
  curatedRouteAppliedToast: string;
  globalSearchPlaceholder: string;
  globalSearchClear: string;
  globalSearchPlacesGroup: string;
  globalSearchProvincesGroup: string;
  globalSearchCountryGroup: string;
  globalComingSoon: string;
  globalSearchNoMatch: string;
  countryKorea: string;
  countryJapan: string;
  countryRussia: string;
  countrySingapore: string;
  countryHongKong: string;
  countryMacau: string;
  countrySelectorTitle: string;
  countrySelectorSubtitle: string;
  countryModeGlobe: string;
  countryModeMap: string;
  countryModeSearch: string;
  countryActiveBadge: string;
  countrySelectKoreaAction: string;
  countrySelectJapanAction: string;
  countrySelectRussiaAction: string;
  countrySelectSingaporeAction: string;
  countrySelectHongKongAction: string;
  countrySelectMacauAction: string;
  countryGlobeHint: string;
  overviewTitleJapan: string;
  overviewSubJapan: string;
  japanMap: string;
  overviewTitleSingapore: string;
  overviewSubSingapore: string;
  singaporeMap: string;
  overviewTitleHongKong: string;
  overviewSubHongKong: string;
  hongKongMap: string;
  overviewTitleMacau: string;
  overviewSubMacau: string;
  macauMap: string;
  categoryAttractions: string;
  categoryCafes: string;
  socialReviewsTitle: string;
  naverPlace: string;
  naverBlogReview: string;
  googleYandexReview: string;
  googleReview: string;
  instagramTag: string;
  tiktokYoutubeReview: string;
  travelTipsTitle: string;
  aiPlannerTitle: string;
  aiPlannerPlaceholder: string;
  aiPlannerPlaceholderRussia: string;
  aiPlannerPlaceholderJapan: string;
  aiPlannerGenerate: string;
  aiPlannerGenerating: string;
  aiPlannerDaysLabel: string;
  aiPlannerAppliedToast: string;
  aiPlannerFallbackBadge: string;
  aiPlannerGeminiBadge: string;
  calendarStartDateShort: string;
  calendarGoogleFullTrip: string;
  calendarDownloadIcsShort: string;
  calendarByDayLabel: string;
  countryComingSoonShort: string;
  copyShareLink: string;
  shareLinkCopied: string;
  shareLinkLoadedToast: string;
  purgeAllDataButton: string;
  purgeAllDataDone: string;
  aiPlannerEmptyError: string;
  aiPlannerInvalidError: string;
  aiPlannerSkeletonText: string;
  aiPlannerFallbackNotice: string;
  aiPlannerFallbackNoticeRussia: string;
  aiPlannerFallbackNoticeJapan: string;
  aiPlannerPlaceholderSingapore: string;
  aiPlannerFallbackNoticeSingapore: string;
  aiPlannerPlaceholderHongKong: string;
  aiPlannerFallbackNoticeHongKong: string;
  aiPlannerPlaceholderMacau: string;
  aiPlannerFallbackNoticeMacau: string;
  photoLoadingLabel: string;
  loadingRegionLabel: string;
  globalSearchEmptyHint: string;
  highlightsMenuLabel: string;
  accessRouteLabel: string;
  localTipLabel: string;
  desktopNavExplore: string;
  desktopNavGlobe: string;
  desktopNavCourses: string;
  desktopNavRoute: string;
  desktopNavTips: string;
  desktopNavSettings: string;
  filterAll: string;
  filterAttractions: string;
  filterDining: string;
  filterCafes: string;
  kpiTotalStops: string;
  kpiDistance: string;
  kpiDuration: string;
  kpiDays: string;
  kpiUnitStops: string;
  kpiUnitDays: string;
  confirmRouteAction: string;
  previewCourseBadge: string;
  compareCurrentRouteLabel: string;
  comparePreviewRouteLabel: string;
  cancelPreviewAction: string;
  backToRoutePanel: string;
  inspectorEmptyHint: string;
  releaseNotesTitle: string;
  releaseNotesSummary: string;
  desktopProvinceLabel: string;
  openPlaceInspector: string;
}
