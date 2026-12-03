import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { createClient } from "microcms-js-sdk";

const client = createClient({
  serviceDomain: import.meta.env.MICROCMS_SERVICE_DOMAIN,
  apiKey: import.meta.env.MICROCMS_API_KEY,
});

function replaceAssetDomain(value: string): string {
  return value.replace(
    /https:\/\/images\.microcms-assets\.io\/assets\/[^\"]+\/([^\"]+)/g,
    "https://fly.tawashi.jp/assets/$1",
  );
}

const microCMSLoader = (endpoint: string) => {
  return async () => {
    try {
      console.log(`microCMSから${endpoint}データを取得中...`);
      const response = await client.getAllContents({ endpoint });
      for (const item of response) {
        if (item.eyecatch?.url) {
          item.eyecatch.url = replaceAssetDomain(item.eyecatch.url);
        }
        if (typeof item.content === "string") {
          item.content = replaceAssetDomain(item.content);
        }
      }
      console.log(`${response.length}件の${endpoint}を取得しました`);
      return response;
    } catch (error) {
      console.error(`microCMSからの${endpoint}取得に失敗:`, error);
      throw error;
    }
  };
};

const microCMSDateFields = {
  createdAt: z.string(),
  updatedAt: z.string(),
  publishedAt: z.string(),
  revisedAt: z.string(),
};

const blogs = defineCollection({
  loader: microCMSLoader("blogs"),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    content: z.string(),
    description: z.string().optional().default(""),
    eyecatch: z.object({ url: z.string() }).optional(),
    category: z.object({ id: z.string(), name: z.string() }).optional(),
    ...microCMSDateFields,
  }),
});

export const collections = {
  blogs,
};
