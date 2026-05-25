import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // OpenAI client (lazy initialization would be better but for this scope it's okay)
  const getOpenAI = () => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === "MY_OPENAI_API_KEY") {
      return null;
    }
    return new OpenAI({ apiKey });
  };

  // API Routes
  app.get("/api/videos/random", async (req, res) => {
    try {
      const data = await fs.readFile(path.join(process.cwd(), "data/videos.json"), "utf-8");
      const videos = JSON.parse(data);
      const randomVideo = videos[Math.floor(Math.random() * videos.length)];
      res.json(randomVideo);
    } catch (error) {
      res.status(500).json({ error: "Failed to load videos" });
    }
  });

  app.post("/api/diagnose", (req, res) => {
    const { retention3s } = req.body;
    let result = {};

    if (retention3s >= 80) {
      result = { 
        grade: "success", 
        label: "후킹 성공", 
        guide: "완벽합니다! 초반 3초 구성을 유지하세요.",
        insight: "시청자들이 도입부에서 매우 높은 몰입도를 보이고 있습니다. 인트로의 시각 효과와 첫 대사가 완벽하게 타겟 오디언스의 흥미를 끌었습니다.",
        strategy: "현재 도입부 포맷(자막 스타일, 효과음, 초반 앵글 전환 속도 등)을 시그니처 템플릿으로 공식화하여 다음 영상에도 지속적으로 적용하세요."
      };
    } else if (retention3s >= 60) {
      result = { 
        grade: "good", 
        label: "양호", 
        guide: "더 강렬한 첫 문장으로 개선해보세요.",
        insight: "전반적으로 안정적인 시작이지만, 약 2~3초 지점에서 미세한 이탈 흐름이 관찰됩니다. 첫 대사가 다소 길거나 초반 비주얼 임팩트가 살짝 부족할 수 있습니다.",
        strategy: "오프닝 멘트의 속도를 10% 빠르게 조절하거나, 2초 지점에 화면을 줌인하는 등 시각적 변화(패턴 인터럽트)를 주어 몰입을 연장시키세요."
      };
    } else if (retention3s >= 40) {
      result = { 
        grade: "warning", 
        label: "개선 필요", 
        guide: "핵심 내용을 2초 안에 노출하는 구성을 시도하세요.",
        insight: "3초 만에 절반에 가까운 시청자가 이탈하고 있습니다. 썸네일/제목에서 기대한 내용이 영상 시작 직후 즉시 나타나지 않아 실망감을 느꼈을 가능성이 큽니다.",
        strategy: "인트로의 쓸데없는 인사말(\"안녕하세요 누구입니다~\")이나 긴 로고 애니메이션을 완전히 제거하고, 썸네일에 나온 핵심 키워드를 첫 2초 이내에 언급하며 곧바로 본론으로 들어가세요."
      };
    } else {
      result = { 
        grade: "danger", 
        label: "위험", 
        guide: "첫 문장 수정 필수! 핵심 키워드를 즉시 노출하세요.",
        insight: "대다수의 시청자가 영상을 누르자마자 이탈하고 있습니다. 썸네일과 실제 영상 도입부의 불일치가 매우 심하거나, 첫 화면의 화질/음질 또는 첫마디가 시청자에게 매력적이지 않습니다.",
        strategy: "영상의 첫 3초 동안 호기심을 유발하는 질문형 문구를 자막으로 크게 배치하고, 시끄러운 배경음이나 정적인 화면 대신 역동적인 B-roll 영상과 긴장감 있는 효과음으로 전면 재구성해야 합니다."
      };
    }

    res.json(result);
  });

  app.get("/api/creators", async (req, res) => {
    try {
      const data = await fs.readFile(path.join(process.cwd(), "data/creators.json"), "utf-8");
      res.json(JSON.parse(data));
    } catch (error) {
      res.status(500).json({ error: "Failed to load creators" });
    }
  });

  app.get("/api/ads", async (req, res) => {
    try {
      const data = await fs.readFile(path.join(process.cwd(), "data/ads.json"), "utf-8");
      res.json(JSON.parse(data));
    } catch (error) {
      res.status(500).json({ error: "Failed to load ads" });
    }
  });

  app.post("/api/ads/match", async (req, res) => {
    try {
      const { creatorId } = req.body;
      const creatorsData = JSON.parse(await fs.readFile(path.join(process.cwd(), "data/creators.json"), "utf-8"));
      const adsData = JSON.parse(await fs.readFile(path.join(process.cwd(), "data/ads.json"), "utf-8"));

      const creator = creatorsData.find((c: any) => c.id === creatorId);
      if (!creator) return res.status(404).json({ error: "Creator not found" });

      const matchedAds = adsData.filter((ad: any) => ad.minRetention <= creator.retention);
      const unmatchedAds = adsData.filter((ad: any) => ad.minRetention > creator.retention);

      res.json({ creator, matchedAds, unmatchedAds });
    } catch (error) {
      res.status(500).json({ error: "Matching failed" });
    }
  });

  app.post("/api/hooks/generate", async (req, res) => {
    const { genre, keyword } = req.body;
    
    // Use key from environment
    const targetKey = process.env.OPENAI_API_KEY;
    const openai = (targetKey && targetKey !== "MY_OPENAI_API_KEY") ? new OpenAI({ apiKey: targetKey }) : null;
    
    if (!openai) {
      // Fallback dummy data if no API key
      return res.json({
        hooks: [
          `왜 아무도 ${keyword}에 대해 말해주지 않았을까요?`,
          `${genre}에서 가장 중요한 3가지를 공개합니다.`,
          `${keyword} 하나로 삶이 바뀐 이유`
        ],
        titles: [
          `${keyword} 절대 실패하지 않는 법`,
          `${genre} 크리에이터라면 꼭 봐야 할 영상`,
          `${keyword} 100만 조회수 비밀 공개`
        ],
        hashtags: ["#크리에이터", `#${genre}`, `#${keyword}`, "#꿀팁", "#유튜브성공"]
      });
    }

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "당신은 유튜브 크리에이터 전문 카피라이터입니다." },
          { 
            role: "user", 
            content: `장르: ${genre}, 주제 키워드: ${keyword}\n다음을 JSON 형식으로 생성해주세요:\n{\n  "hooks": ["후킹문구1", "후킹문구2", "후킹문구3"],\n  "titles": ["제목1", "제목2", "제목3"],\n  "hashtags": ["#태그1", "#태그2", "#태그3", "#태그4", "#태그5"]\n}\nJSON만 반환하세요.` 
          }
        ],
        temperature: 0.8,
        max_tokens: 500,
        response_format: { type: "json_object" }
      });

      let content = completion.choices[0].message.content || "{}";
      // Strip markdown code fences if present
      content = content.replace(/```json\n?/, "").replace(/```\n?/, "").trim();
      res.json(JSON.parse(content));
    } catch (error) {
      console.error("OpenAI Error:", error);
      res.status(500).json({ error: "AI generation failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
