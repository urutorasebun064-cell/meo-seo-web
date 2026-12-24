"use client";
import { useState } from "react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [data, setData] = useState(null);

  const analyze = async () => {
    if (!url) return alert("请输入网址");
    setLoading(true);
    setData(null);
    setProgress(10);
    setStatus("正在抓取网页...");

    const steps = [
      { p: 25, t: "正在识别店铺与地址..." },
      { p: 50, t: "正在检索周边竞品..." },
      { p: 75, t: "正在生成 SEO 诊断与修复代码..." },
      { p: 95, t: "整理结果..." },
    ];
    let i = 0;
    const timer = setInterval(() => {
      if (i < steps.length) {
        setProgress(steps[i].p);
        setStatus(steps[i].t);
        i++;
      }
    }, 700);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      clearInterval(timer);
      setProgress(100);
      setStatus("完成");
      setData(json);
    } catch (e) {
      clearInterval(timer);
      alert("分析失败，请重试");
    }
    setLoading(false);
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    alert("已复制");
  };

  return (
    <div
      style={{
        fontFamily: "system-ui, sans-serif",
        background: "#0c0e11",
        color: "#e6edf3",
        minHeight: "100vh",
        padding: "2rem 1rem",
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <h1
          style={{
            textAlign: "center",
            background: "linear-gradient(90deg,#58a6ff,#3fb950)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          📍 Local MEO + SEO Radar
        </h1>
        <p
          style={{
            textAlign: "center",
            color: "#8b949e",
            marginBottom: "2rem",
          }}
        >
          打开即用 · 贴入店铺网址，一键分析
        </p>

        <div style={{ display: "flex", gap: 8, marginBottom: "1.5rem" }}>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="贴入店铺官网或落地页 URL"
            style={{
              flex: 1,
              padding: "0.9rem 1rem",
              borderRadius: 8,
              border: "1px solid #30363d",
              background: "#161b22",
              color: "#e6edf3",
              fontSize: 16,
            }}
          />
          <button
            onClick={analyze}
            disabled={loading}
            style={{
              padding: "0.9rem 1.4rem",
              background: "#58a6ff",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {loading ? "分析中..." : "开始分析"}
          </button>
        </div>

        {loading && (
          <div style={{ marginBottom: "1.5rem" }}>
            <div
              style={{ height: 8, background: "#21262d", borderRadius: 4 }}
            >
              <div
                style={{
                  height: "100%",
                  width: progress + "%",
                  background: "linear-gradient(90deg,#58a6ff,#3fb950)",
                  transition: "width .4s",
                }}
              />
            </div>
            <div
              style={{
                textAlign: "center",
                color: "#8b949e",
                marginTop: 8,
              }}
            >
              {status}
            </div>
          </div>
        )}

        {data && (
          <div>
            {data.usedRealApi && (
              <div
                style={{
                  background: "#3fb95022",
                  color: "#3fb950",
                  padding: "8px 12px",
                  borderRadius: 6,
                  marginBottom: 12,
                  fontSize: 14,
                }}
              >
                ✅ 已使用真实 Google Places API
              </div>
            )}
            {data.usedXai && (
              <div
                style={{
                  background: "#58a6ff22",
                  color: "#58a6ff",
                  padding: "8px 12px",
                  borderRadius: 6,
                  marginBottom: 12,
                  fontSize: 14,
                }}
              >
                ✅ 已使用 xAI 生成内容
              </div>
            )}

            <div
              style={{
                background: "#161b22",
                border: "1px solid #30363d",
                borderRadius: 10,
                padding: "1.2rem",
                marginBottom: "1rem",
              }}
            >
              <h2 style={{ color: "#58a6ff", marginBottom: 12 }}>
                🏪 店铺概览
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ color: "#8b949e", fontSize: 13 }}>店名</div>
                  <div style={{ fontSize: 18, fontWeight: 600 }}>
                    {data.profile?.name}
                  </div>
                </div>
                <div>
                  <div style={{ color: "#8b949e", fontSize: 13 }}>地址</div>
                  <div style={{ fontSize: 16 }}>{data.profile?.address}</div>
                </div>
                <div>
                  <div style={{ color: "#8b949e", fontSize: 13 }}>品类</div>
                  <div>{data.profile?.category}</div>
                </div>
                <div>
                  <div style={{ color: "#8b949e", fontSize: 13 }}>关键词</div>
                  <div>{(data.profile?.keywords || []).join("、")}</div>
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#161b22",
                border: "1px solid #30363d",
                borderRadius: 10,
                padding: "1.2rem",
                marginBottom: "1rem",
                overflowX: "auto",
              }}
            >
              <h2 style={{ color: "#58a6ff", marginBottom: 12 }}>
                ⚔️ 周边竞品对比
              </h2>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 14,
                }}
              >
                <thead>
                  <tr style={{ color: "#8b949e" }}>
                    <th style={{ textAlign: "left", padding: 8 }}>排名</th>
                    <th style={{ textAlign: "left", padding: 8 }}>店名</th>
                    <th style={{ textAlign: "left", padding: 8 }}>评分</th>
                    <th style={{ textAlign: "left", padding: 8 }}>评价数</th>
                    <th style={{ textAlign: "left", padding: 8 }}>优势</th>
                    <th style={{ textAlign: "left", padding: 8 }}>差评痛点</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.competitors || []).map((c, i) => (
                    <tr
                      key={i}
                      style={{
                        background: c.isOwn
                          ? "rgba(88,166,255,0.12)"
                          : "transparent",
                      }}
                    >
                      <td
                        style={{
                          padding: 8,
                          borderBottom: "1px solid #30363d",
                        }}
                      >
                        {c.rank}
                      </td>
                      <td
                        style={{
                          padding: 8,
                          borderBottom: "1px solid #30363d",
                        }}
                      >
                        {c.name}
                      </td>
                      <td
                        style={{
                          padding: 8,
                          borderBottom: "1px solid #30363d",
                        }}
                      >
                        {c.rating}
                      </td>
                      <td
                        style={{
                          padding: 8,
                          borderBottom: "1px solid #30363d",
                        }}
                      >
                        {c.reviews}
                      </td>
                      <td
                        style={{
                          padding: 8,
                          borderBottom: "1px solid #30363d",
                        }}
                      >
                        {c.good}
                      </td>
                      <td
                        style={{
                          padding: 8,
                          borderBottom: "1px solid #30363d",
                        }}
                      >
                        {c.bad}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                background: "#161b22",
                border: "1px solid #30363d",
                borderRadius: 10,
                padding: "1.2rem",
                marginBottom: "1rem",
              }}
            >
              <h2 style={{ color: "#58a6ff", marginBottom: 12 }}>
                🔍 SEO 体检
              </h2>
              {(data.seoIssues || []).map((iss, i) => (
                <div key={i} style={{ margin: "8px 0" }}>
                  <span
                    style={{
                      background:
                        iss.level === "red"
                          ? "#f8514922"
                          : iss.level === "yellow"
                          ? "#d2992222"
                          : "#3fb95022",
                      color:
                        iss.level === "red"
                          ? "#f85149"
                          : iss.level === "yellow"
                          ? "#d29922"
                          : "#3fb950",
                      padding: "2px 8px",
                      borderRadius: 4,
                      fontSize: 12,
                      marginRight: 8,
                    }}
                  >
                    {iss.level === "red"
                      ? "红"
                      : iss.level === "yellow"
                      ? "黄"
                      : "绿"}
                  </span>
                  {iss.item} — {iss.msg}
                  {iss.item === "LocalBusiness Schema" && (
                    <div>
                      <pre
                        style={{
                          background: "#0d1117",
                          padding: 12,
                          borderRadius: 6,
                          fontSize: 12,
                          marginTop: 8,
                          overflowX: "auto",
                        }}
                      >
                        {JSON.stringify(data.jsonld, null, 2)}
                      </pre>
                      <button
                        onClick={() =>
                          copyText(JSON.stringify(data.jsonld, null, 2))
                        }
                        style={{
                          marginTop: 6,
                          padding: "4px 10px",
                          background: "#21262d",
                          color: "#e6edf3",
                          border: "1px solid #30363d",
                          borderRadius: 6,
                          cursor: "pointer",
                        }}
                      >
                        一键复制修复代码
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div
              style={{
                background: "#161b22",
                border: "1px solid #30363d",
                borderRadius: 10,
                padding: "1.2rem",
              }}
            >
              <h2 style={{ color: "#58a6ff", marginBottom: 12 }}>
                💡 定制优化方案
              </h2>
              <pre
                style={{
                  background: "#0d1117",
                  padding: 12,
                  borderRadius: 6,
                  fontSize: 13,
                  whiteSpace: "pre-wrap",
                }}
              >
{`改前 Title: ${data.rewrites?.beforeTitle || ""}
改后 Title: ${data.rewrites?.afterTitle || ""}

改前 Meta: ${data.rewrites?.beforeMeta || ""}
改后 Meta: ${data.rewrites?.afterMeta || ""}`}
              </pre>
              <div style={{ marginTop: 12 }}>
                <strong>日文落地页草稿：</strong>
                {(data.drafts || []).map((d, i) => (
                  <div
                    key={i}
                    style={{
                      margin: "8px 0",
                      padding: 10,
                      background: "#0d1117",
                      borderRadius: 6,
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      {d.title}
                    </div>
                    <div style={{ color: "#8b949e", fontSize: 13, whiteSpace: "pre-wrap" }}>
                      {d.content}
                    </div>
                    <button
                      onClick={() => copyText(d.content)}
                      style={{
                        marginTop: 6,
                        padding: "4px 10px",
                        background: "#21262d",
                        color: "#e6edf3",
                        border: "1px solid #30363d",
                        borderRadius: 6,
                        cursor: "pointer",
                        fontSize: 12,
                      }}
                    >
                      复制
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12 }}>
                <strong>GBP 投稿：</strong>
                <div
                  style={{
                    marginTop: 6,
                    padding: 10,
                    background: "#0d1117",
                    borderRadius: 6,
                    whiteSpace: "pre-wrap",
                    fontSize: 13,
                  }}
                >
                  {data.gbp}
                </div>
                <button
                  onClick={() => copyText(data.gbp)}
                  style={{
                    marginTop: 6,
                    padding: "4px 10px",
                    background: "#21262d",
                    color: "#e6edf3",
                    border: "1px solid #30363d",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  复制 GBP 文案
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
