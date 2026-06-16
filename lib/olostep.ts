import Olostep from "olostep";

export const olostep = new Olostep({ apiKey: process.env.OLOSTEP_API_KEY! });

export async function scrapeUrl(url: string) {
  const result = await olostep.scrapes.create({
    url,
    formats: ["markdown"],
    waitBeforeScraping: 7000,
  });
  return result;
}
