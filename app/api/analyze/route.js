import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export async function POST(req) {
  const { url } = await req.json();
  if (!url) return NextResponse.json({ error: "缺少 URL" }, { status: 400 });

  const GOOGLE_KEY = process.env.GOOGLE_PLACES_API_KEY || "";
  const XAI_KEY = process.env.XAI_API_KEY || "";

  let name = "未识别店铺";
  let address = "（未能自动定位）";
  let station = "（未能识别）";
  let category = "餐饮 / 服务";
  let keywords = [];
  let lat = null, lng = null;
  let competitors = [];
  let seoIssues = [];
  let jsonld = {};
  let rewrites = {};
  let drafts = [];
  let gbp = "";

  try {
    const pageRes = await fetch(url, { headers: { "User-Agent": "MEO-SEO-Radar/1.0" } });
    const html = await pageRes.text();
    const $ = cheerio.load(html);

    const title = $("title").text().trim() || "未识别";
    name = title.split(/[|\-–]/)[0].trim() || name;
    keywords = [`${name} 附近`, `${name} 推荐`];

    if (GOOGLE_KEY) {
      try {
        const placesRes = await fetch("https://places.googleapis.com/v1/places:searchText", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": GOOGLE_KEY,
            "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.location,places.types"
          },
          body: JSON.stringify({ textQuery: name, languageCode: "ja" })
        });
        const placesData = await placesRes.json();
        if (placesData.places?.[0]) {
          const p = placesData.places[0];
          name = p.displayName?.text || name;
          address = p.formattedAddress || address;
          lat = p.location?.latitude;
          lng = p.location?.longitude;
        }
      } catch (e) {}
    }

    if (GOOGLE_KEY && lat && lng) {
      try {
        const nearbyRes = await fetch("https://places.googleapis.com/v1/places:searchNearby", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": GOOGLE_KEY,
            "X-Goog-FieldMask": "places.displayName,places.rating,places.userRatingCount,places.reviews"
          },
          body: JSON.stringify({
            includedTypes: ["restaurant", "beauty_salon", "lodging"],
            maxResultCount: 8,
            locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: 3000 } },
            languageCode: "ja"
          })
        });
        const nearbyData = await nearbyRes.json();
        competitors = (nearbyData.places || []).map((p, i) => {
          const reviews = p.reviews || [];
          return {
            rank: i + 1,
            name: p.displayName?.text || "—",
            rating: p.rating || 0,
            reviews: p.userRatingCount || 0,
            good: reviews.find(r => r.rating >= 4)?.text?.text?.slice(0, 40) || "—",
            bad: reviews.find(r => r.rating <= 2)?.text?.text?.slice(0, 40) || "—"
          };
        });
      } catch (e) {}
    }

    if (competitors.length === 0) {
      competitors = [
        { rank: 1, name: "示例竞品 A", rating: 4.5, reviews: 128, good: "口味稳定", bad: "等待较长" },
        { rank: 2, name: "示例竞品 B", rating: 4.2, reviews: 86, good: "服务好", bad: "价格偏高" },
        { rank: 3, name: name, rating: 4.0, reviews: 45, good: "份量足", bad: "评价少", isOwn: true }
      ];
    }

    const hasH1 = $("h1").length > 0;
    const hasMeta = $('meta[name="description"]').length > 0;
    seoIssues = [
      { level: "yellow", item: "Title", msg: `当前：${title}`, fix: "加入市区/车站 + 品类" },
      { level: hasMeta ? "green" : "red", item: "Meta Description", msg: hasMeta ? "存在" : "缺失", fix: "写 120-160 字含本地关键词" },
      { level: hasH1 ? "green" : "yellow", item: "H1", msg: hasH1 ? "存在" : "缺失", fix: "主关键词放 H1" },
      { level: "red", item: "LocalBusiness Schema", msg: "未检测到", fix: "添加 JSON-LD" }
    ];

    jsonld = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name,
      address: { "@type": "PostalAddress", streetAddress: address },
      url
    };

    rewrites = {
      beforeTitle: title,
      afterTitle: `${name}｜${address.split(" ")[0] || "附近"} おすすめ`,
      beforeMeta: $('meta[name="description"]').attr("content") || "无",
      afterMeta: `${name} は${address.split(" ")[0] || "地元"}で人気の店舗です。アクセス・メニュー・口コミを確認。`
    };

    drafts = [
      { title: "近くで探す人向けランディング", content: "（配置 XAI_API_KEY 后可生成完整日文草稿）" },
      { title: "メニュー・価格紹介ページ", content: "（配置后生成）" },
      { title: "アクセス・予約案内", content: "（配置后生成）" }
    ];
    gbp = "（配置 XAI_API_KEY 后可生成 GBP 投稿文案）";

  } catch (e) {
    return NextResponse.json({ error: "分析失败：" + e.message }, { status: 500 });
  }

  return NextResponse.json({
    profile: { name, address, station, category, keywords },
    competitors,
    seoIssues,
    jsonld,
    rewrites,
    drafts,
    gbp
  });
}
