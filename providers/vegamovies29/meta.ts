import { Info, ProviderContext } from "../types";

export const getMeta = async function ({
  link,
  providerContext,
}: {
  link: string;
  providerContext: ProviderContext;
}): Promise<Info> {
  const { axios, cheerio, commonHeaders } = providerContext;
  const { data } = await axios.get(link, { headers: commonHeaders });
  const $ = cheerio.load(data);
  const base = new URL(link).origin;

  const title = $("h1.entry-title").text().trim();
  const image =
    $('meta[property="og:image"]').attr("content") ||
    new URL($("article img").first().attr("src") || "", base + "/").href;

  let synopsis = "";
  $("p").each((_: any, p: any) => {
    const t = $(p).text().trim();
    if (
      t.length > synopsis.length &&
      t.length < 600 &&
      !/download/i.test(t.slice(0, 40)) &&
      !t.includes("vegamovies")
    )
      synopsis = t;
  });
  if (!synopsis) synopsis = $('meta[name="description"]').attr("content") || "";

  const bodyText = $("body").text();
  const cast = bodyText.match(/Cast:\s*([^\n\r]+)/i)?.[1]?.split(",").map((s: string) => s.trim()).filter(Boolean);
  const rating = $(".movie-imdb-badge").attr("data-rating") || $(".movie-imdb-badge").text().match(/[\d.]+/)?.[0];

  const directLinks: Info["linkList"][number]["directLinks"] = [];
  $('a[href*="nexdrive"]').each((_: any, a: any) => {
    const href = $(a).attr("href");
    if (!href) return;
    directLinks!.push({
      title: $(a).text().replace(/\s+/g, " ").trim() || "Download",
      link: href,
      type: "movie",
    });
  });

  return {
    title,
    synopsis,
    image,
    poster: image,
    type: "movie",
    cast,
    rating,
    tags: [],
    imdbId: "",
    webUrl: link,
    linkList: [{ title: "Download Links", directLinks }],
  };
};
