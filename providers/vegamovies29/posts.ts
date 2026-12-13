import { Post, ProviderContext } from "../types";

const DEFAULT_BASE = "https://vegamovies29.co.in";

const getBase = async (providerContext: ProviderContext) => {
  const custom = await providerContext.kvStore?.get<string>("baseUrlOverride");
  return (custom?.trim() || DEFAULT_BASE).replace(/\/$/, "");
};

const abs = (url: string | undefined, base: string) =>
  url ? new URL(url, base + "/").href : "";

const parsePosts = (html: string, base: string, cheerio: any): Post[] => {
  const $ = cheerio.load(html);
  const posts: Post[] = [];
  const seen = new Set<string>();
  $(".post-item-wrap").each((_: any, el: any) => {
    const a = $(el).find("a.blog-img").first();
    const link = abs(a.attr("href"), base);
    if (!link || seen.has(link)) return;
    seen.add(link);
    posts.push({
      title: (a.attr("title") || $(el).find(".post-title a").text() || "").trim(),
      link,
      image: abs(a.find("img").attr("src"), base),
      tag: $(el).find(".video-label").first().text().trim() || undefined,
    });
  });
  return posts.filter((p) => p.title && p.link);
};

export const getPosts = async function ({
  filter,
  page,
  providerContext,
}: {
  filter: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const base = await getBase(providerContext);
  const path =
    page > 1
      ? `${filter.replace(/\/?$/, "/")}page/${page}/`
      : filter.startsWith("http")
        ? filter
        : filter;
  const url = path.startsWith("http") ? path : `${base}${path}`;
  const { data } = await providerContext.axios.get(url, {
    headers: providerContext.commonHeaders,
  });
  return parsePosts(data, base, providerContext.cheerio);
};

export const getSearchPosts = async function ({
  searchQuery,
  page,
  providerContext,
}: {
  searchQuery: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const base = await getBase(providerContext);
  // POST search is Cloudflare-challenged; the equivalent GET works.
  const url = `${base}/index.php?do=search&subaction=search&story=${encodeURIComponent(
    searchQuery,
  )}${page > 1 ? `&page=${page}` : ""}`;
  const { data } = await providerContext.axios.get(url, {
    headers: providerContext.commonHeaders,
  });
  return parsePosts(data, base, providerContext.cheerio);
};
