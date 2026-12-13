import { Stream, ProviderContext } from "../types";

const qualityOf = (text: string) =>
  text.match(/\b(2160p|1080p|720p|480p|360p)\b/i)?.[1]?.replace("p", "") || "";

export const getStream = async function ({
  link,
  providerContext,
}: {
  link: string;
  type: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
  isDownload?: boolean;
}): Promise<Stream[]> {
  const { axios, cheerio, commonHeaders } = providerContext;

  // Link already points at the download host (from getMeta directLinks).
  if (link.includes("nexdrive")) {
    return [{ server: "NexDrive", link, type: "direct" }];
  }

  const { data } = await axios.get(link, { headers: commonHeaders });
  const $ = cheerio.load(data);
  const streams: Stream[] = [];
  $('a[href*="nexdrive"]').each((_: any, a: any) => {
    const href = $(a).attr("href");
    if (!href) return;
    let quality = qualityOf($(a).closest("h3, h4").text());
    if (!quality) {
      $(a)
        .closest("h3, h4")
        .prevAll("h3, h4")
        .each((_: any, h: any) => {
          if (!quality) quality = qualityOf($(h).text());
        });
    }
    quality = quality || qualityOf($(a).text());
    streams.push({
      server: quality ? `NexDrive ${quality}p` : "NexDrive",
      link: href,
      type: "direct",
      quality: quality || undefined,
      tag: $(a).text().replace(/\s+/g, " ").trim(),
    });
  });
  return streams;
};
