export const PORTALS: Array<{
  name: string;
  searchUrl: (trade: string, location: string) => string;
  detailBaseUrl: string;
}> = [
  {
    name: "SAM.gov",
    searchUrl: (trade: string, location: string) =>
      `https://sam.gov/search/?page=1&pageSize=25&sort=-modifiedDate&index=opp&sfm%5BsimpleSearch%5D%5BkeywordTags%5D%5B0%5D%5Bvalue%5D=${encodeURIComponent(trade)}&sfm%5Bstatus%5D%5Bis_active%5D=true`,
    detailBaseUrl: "https://sam.gov",
  },
  {
    name: "NYSCR",
    searchUrl: (trade: string, _location: string) =>
      `https://www.nyscr.ny.gov/Ads/Search?Keyword=${encodeURIComponent(trade)}&Status=Open&Top=25&Sort=-DateIssued`,
    detailBaseUrl: "https://www.nyscr.ny.gov/Ads/Details/",
  },
];
