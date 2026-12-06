export interface TravelGuideItem {
  id: string;
  label: string;
  body: string;
}

export interface CountryTravelGuide {
  title: string;
  subtitle: string;
  items: TravelGuideItem[];
}
