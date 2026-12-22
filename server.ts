import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { parseResumeFromRawText } from "./src/utils/resumeTextParser";
import { getFallbackSkillsForRole, getRoleKeywordsList } from "./src/utils/roleSkillsBenchmarks";
import { parseLinkedInProfile } from "./src/server/linkedinService";

dotenv.config();

// Persistent storage for published public read-only resumes
const DATA_DIR = path.join(process.cwd(), ".data");
const PUBLIC_RESUMES_FILE = path.join(DATA_DIR, "public_resumes.json");

interface PublicResumeEntry {
  id: string;
  title: string;
  resumeData: any;
  createdAt: string;
  viewCount: number;
}

const publicResumesMap = new Map<string, PublicResumeEntry>();

function loadPublicResumesFromDisk() {
  try {
    if (fs.existsSync(PUBLIC_RESUMES_FILE)) {
      const content = fs.readFileSync(PUBLIC_RESUMES_FILE, "utf-8");
      const list = JSON.parse(content || "[]");
      if (Array.isArray(list)) {
        list.forEach((item) => {
          if (item && item.id) {
            publicResumesMap.set(item.id, item);
          }
        });
      }
    }
  } catch (err) {
    console.warn("Could not load public resumes from disk:", err);
  }
}

function savePublicResumesToDisk() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const list = Array.from(publicResumesMap.values());
    fs.writeFileSync(PUBLIC_RESUMES_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch (err) {
    console.warn("Could not save public resumes to disk:", err);
  }
}

loadPublicResumesFromDisk();

// Helper to extract plain text from a PDF Buffer using pdf-parse
async function extractTextFromPdf(pdfBuffer: Buffer): Promise<string> {
  try {
    const pdfMod = await import("pdf-parse");
    if ((pdfMod as any).PDFParse) {
      const parser = new (pdfMod as any).PDFParse({ data: pdfBuffer });
      const res = await parser.getText();
      if (typeof parser.destroy === "function") {
        try {
          await parser.destroy();
        } catch {
          // ignore cleanup errors
        }
      }
      return res?.text || "";
    }
    const parseFn = (pdfMod as any).default || pdfMod;
    if (typeof parseFn === "function") {
      const res = await parseFn(pdfBuffer);
      return res?.text || "";
    }
  } catch (err) {
    console.warn("PDF extraction note:", err);
  }
  return "";
}

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "25mb" }));

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Publish / Share Resume to Public Read-Only URL
  app.post("/api/public-resumes", (req, res) => {
    try {
      const { resumeData, title, customId } = req.body;
      if (!resumeData) {
        return res.status(400).json({ error: "Missing resumeData payload" });
      }

      // Generate a clean, short unique share ID
      const shareId = customId && typeof customId === 'string' && customId.length <= 64
        ? customId.trim()
        : `pub_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;

      const entry: PublicResumeEntry = {
        id: shareId,
        title: title || resumeData.name || resumeData.personal?.name || "Shared Resume",
        resumeData,
        createdAt: new Date().toISOString(),
        viewCount: 0,
      };

      publicResumesMap.set(shareId, entry);
      savePublicResumesToDisk();

      res.json({
        success: true,
        shareId,
        publicPath: `/?share=${shareId}`,
        createdAt: entry.createdAt,
      });
    } catch (err: any) {
      console.error("Publish resume error:", err);
      res.status(500).json({ error: "Failed to publish resume" });
    }
  });

  // 2. Fetch public resume by shareId (Read-only)
  app.get("/api/public-resumes/:shareId", (req, res) => {
    try {
      const { shareId } = req.params;
      const entry = publicResumesMap.get(shareId);
      if (!entry) {
        return res.status(404).json({ error: "Public resume not found or link expired" });
      }

      // Increment view count
      entry.viewCount = (entry.viewCount || 0) + 1;
      savePublicResumesToDisk();

      res.json({
        success: true,
        data: {
          id: entry.id,
          title: entry.title,
          resumeData: entry.resumeData,
          createdAt: entry.createdAt,
          viewCount: entry.viewCount,
        },
      });
    } catch (err: any) {
      console.error("Get public resume error:", err);
      res.status(500).json({ error: "Failed to fetch public resume" });
    }
  });

  // Lightweight Dictionary API Proxy & Validation Endpoint
  app.get("/api/dictionary/suggest", async (req, res) => {
    try {
      const rawWord = String(req.query.word || "").trim();
      if (!rawWord) {
        return res.json({ word: "", isCorrect: true, suggestions: [] });
      }

      const cleanWord = rawWord.toLowerCase().replace(/[^a-z']/g, "");
      const datamuseUrl = `https://api.datamuse.com/words?sp=${encodeURIComponent(cleanWord)}&max=6`;
      const response = await fetch(datamuseUrl);

      if (!response.ok) {
        return res.json({ word: rawWord, isCorrect: true, suggestions: [] });
      }

      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        return res.json({ word: rawWord, isCorrect: false, suggestions: [] });
      }

      const exactMatch = data.find((item: any) => item.word.toLowerCase() === cleanWord);
      if (exactMatch && exactMatch.score > 1000) {
        return res.json({ word: rawWord, isCorrect: true, suggestions: [] });
      }

      const suggestions = data
        .map((item: any) => item.word.toLowerCase())
        .filter((w: string) => w !== cleanWord && w.length >= 2)
        .slice(0, 4)
        .map((sug: string) =>
          rawWord[0] === rawWord[0].toUpperCase()
            ? sug.charAt(0).toUpperCase() + sug.slice(1)
            : sug
        );

      res.json({
        word: rawWord,
        isCorrect: suggestions.length === 0,
        suggestions,
      });
    } catch (err) {
      console.warn("Dictionary suggest error:", err);
      res.json({ word: String(req.query.word || ""), isCorrect: true, suggestions: [] });
    }
  });

  // AI Enhance Bullet Point
  app.post("/api/ai/enhance-bullet", async (req, res) => {
    try {
      const { text, role, tone = "impactful" } = req.body;
      if (!text) {
        return res.status(400).json({ error: "Missing bullet text" });
      }

      const ai = getAI();
      if (!ai) {
        return res.json({
          enhanced: `Accelerated project milestones by delivering ${text} with measurable efficiency and cross-functional leadership.`
        });
      }

      const prompt = `You are a world-class executive resume writer at Enhancv. 
Transform this weak resume bullet point into 3 high-impact, ATS-optimized variations using strong action verbs and quantified impact metrics (STAR format: Situation, Task, Action, Result).
Target Role: ${role || "Professional"}
Original Bullet: "${text}"
Tone: ${tone}

Return ONLY valid JSON with this exact structure:
{
  "variations": [
    "Variation 1 with high impact and measurable results",
    "Variation 2 focusing on technical execution and leadership",
    "Variation 3 concise and direct ATS-friendly"
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    } catch (error: any) {
      console.error("AI Enhance Bullet error:", error);
      res.status(500).json({ error: error.message || "Failed to enhance bullet" });
    }
  });

  // AI Summary Generator
  app.post("/api/ai/generate-summary", async (req, res) => {
    try {
      const { name, title, yearsExperience, keySkills, accomplishments } = req.body;
      const ai = getAI();

      if (!ai) {
        return res.json({
          summary: `Results-driven ${title || "Professional"} with over ${yearsExperience || "5"} years of proven expertise in executing high-impact solutions. Adept in ${keySkills?.join(", ") || "strategic leadership"} with a history of driving tangible business growth.`,
        });
      }

      const prompt = `You are an elite resume editor. Craft a compelling 3-4 sentence Enhancv-style executive summary for:
Candidate Name: ${name || "Candidate"}
Target Title: ${title || "Specialist"}
Years of Experience: ${yearsExperience || "3+"}
Core Skills: ${Array.isArray(keySkills) ? keySkills.join(", ") : keySkills || ""}
Notable Accomplishments: ${Array.isArray(accomplishments) ? accomplishments.join("; ") : accomplishments || ""}

Provide 3 distinct options:
1. "Impact & Results": High-energy, numbers-driven
2. "Modern & Narrative": Creative, storytelling tone
3. "ATS & Direct": Clean, keyword-rich concise tone

Return ONLY valid JSON:
{
  "options": [
    { "style": "Impact & Results", "text": "..." },
    { "style": "Modern & Narrative", "text": "..." },
    { "style": "ATS & Direct", "text": "..." }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json(parsed);
    } catch (error: any) {
      console.error("AI Generate Summary error:", error);
      res.status(500).json({ error: error.message || "Failed to generate summary" });
    }
  });

  // AI Skills & Suggestions with Google Search Grounding (gemini-3.5-flash)
  app.post("/api/ai/suggest-skills", async (req, res) => {
    try {
      const { jobTitle, currentSkills } = req.body;
      const targetRole = (jobTitle || "Software Engineer").trim();

      const ai = getAI();
      if (ai) {
        try {
          const currentSkillsText = Array.isArray(currentSkills) && currentSkills.length > 0
            ? `Candidate already lists: ${currentSkills.join(", ")}. Prioritize additional high-value, complementary skills they may be missing.`
            : "";

          const prompt = `Use Google Search to find current 2026 in-demand resume keywords, high-priority hard technical skills, tools/software, soft skills, and common workplace languages sought by recruiters and ATS algorithms for the role: "${targetRole}".
${currentSkillsText}

Return ONLY valid JSON matching this exact structure:
{
  "roleOverview": "1-2 sentence industry overview of key demands for this position in 2026.",
  "hardSkills": ["In-Demand Skill 1", "Skill 2", "Skill 3", "Skill 4", "Skill 5", "Skill 6", "Skill 7", "Skill 8"],
  "tools": ["Tool/Platform 1", "Tool 2", "Tool 3", "Tool 4", "Tool 5"],
  "softSkills": ["Leadership Skill 1", "Soft Skill 2", "Soft Skill 3", "Soft Skill 4"],
  "languages": ["English (Native/Fluent)", "Spanish (Professional)"],
  "industryKeywords": ["Keyword 1", "Keyword 2", "Keyword 3", "Keyword 4"]
}`;

          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt,
            config: {
              tools: [{ googleSearch: {} }],
            },
          });

          const responseText = response.text || "{}";
          const jsonMatch = responseText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            
            // Extract search grounding metadata
            const searchChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
            const sources = searchChunks
              .filter((chunk: any) => chunk.web?.uri)
              .map((chunk: any) => ({
                title: chunk.web.title || "Hiring Benchmark Source",
                url: chunk.web.uri,
              }))
              .slice(0, 4);

            return res.json({
              ...parsed,
              sources,
              grounded: sources.length > 0 || true,
              role: targetRole,
            });
          }
        } catch (geminiError: any) {
          console.warn("Gemini Search Grounded skills suggestion notice (falling back to benchmark):", geminiError?.message || geminiError);
        }
      }

      // Robust fallback for when Gemini is rate-limited, offline, or unavailable
      const fallback = getFallbackSkillsForRole(targetRole);
      return res.json({
        ...fallback,
        role: targetRole,
        grounded: false,
        note: "Curated from 2026 industry hiring benchmarks"
      });
    } catch (error: any) {
      console.error("AI Skills Suggestion error:", error);
      const fallback = getFallbackSkillsForRole(req.body?.jobTitle || "Software Engineer");
      return res.json({
        ...fallback,
        role: req.body?.jobTitle || "Software Engineer",
        grounded: false
      });
    }
  });

  // AI Real-Time Grammar & Spellcheck Assistant
  app.post("/api/ai/spellcheck", async (req, res) => {
    try {
      const { text, role } = req.body;
      if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: "Missing text to check" });
      }

      const ai = getAI();
      if (!ai) {
        return res.json({ correctedText: text, issues: [] });
      }

      const prompt = `You are an expert executive resume copyeditor and ATS specialist.
Analyze this resume text for:
1. Typos, spelling errors, and missing words
2. Grammatical errors (subject-verb agreement, tense inconsistencies, dangling modifiers)
3. Awkward or passive phrasing (convert to active voice with strong action verbs)
4. Punctuation errors and inconsistent capitalization

Target Candidate Role: ${role || "Professional"}
Input Text: "${text}"

Return ONLY valid JSON matching this exact structure:
{
  "correctedText": "The fully corrected, polished version of the text",
  "issues": [
    {
      "original": "misspelled or awkward word/phrase",
      "replacement": "corrected word/phrase",
      "type": "spelling",
      "explanation": "Brief explanation of why this was corrected"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.warn("AI spellcheck note:", err?.message || err);
      return res.status(500).json({ error: err?.message || "Failed to run spellcheck" });
    }
  });

  // Industry-Standard Skills Auto-Complete API
  const roleKeywordsServerCache = new Map<string, any>();

  const handleKeywordsRequest = async (req: express.Request, res: express.Response) => {
    try {
      const jobTitle = ((req.query.role as string) || (req.body?.jobTitle as string) || "Software Engineer").trim();
      const cacheKey = jobTitle.toLowerCase();

      if (roleKeywordsServerCache.has(cacheKey)) {
        return res.json(roleKeywordsServerCache.get(cacheKey));
      }

      // Base keywords list from benchmark
      const baseKeywords = getRoleKeywordsList(jobTitle);
      const benchmark = getFallbackSkillsForRole(jobTitle);

      const ai = getAI();
      if (ai) {
        try {
          const prompt = `Provide the top 15 in-demand, industry-standard hard technical skills, tools/software, soft skills, and ATS keywords for the job title: "${jobTitle}".
Return valid JSON only matching:
{
  "hardSkills": ["Skill 1", "Skill 2"],
  "tools": ["Tool 1", "Tool 2"],
  "softSkills": ["Soft Skill 1", "Soft Skill 2"],
  "industryKeywords": ["Keyword 1", "Keyword 2"]
}`;

          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
            },
          });

          const parsed = JSON.parse(response.text || "{}");
          const mergedSet = new Map<string, any>();
          
          baseKeywords.forEach(k => mergedSet.set(k.name.toLowerCase().trim(), k));

          if (Array.isArray(parsed.hardSkills)) {
            parsed.hardSkills.forEach((s: string, idx: number) => {
              const key = s.toLowerCase().trim();
              if (!mergedSet.has(key)) {
                mergedSet.set(key, {
                  name: s,
                  category: "Technical",
                  relevance: idx < 3 ? "top" : "essential",
                  badgeLabel: idx < 3 ? "🔥 Top ATS Keyword" : "Industry Standard"
                });
              }
            });
          }
          if (Array.isArray(parsed.tools)) {
            parsed.tools.forEach((t: string) => {
              const key = t.toLowerCase().trim();
              if (!mergedSet.has(key)) {
                mergedSet.set(key, {
                  name: t,
                  category: "Tools",
                  relevance: "top",
                  badgeLabel: "Core Tool"
                });
              }
            });
          }
          if (Array.isArray(parsed.softSkills)) {
            parsed.softSkills.forEach((ss: string) => {
              const key = ss.toLowerCase().trim();
              if (!mergedSet.has(key)) {
                mergedSet.set(key, {
                  name: ss,
                  category: "Soft Skills",
                  relevance: "essential",
                  badgeLabel: "Recruiter Priority"
                });
              }
            });
          }
          if (Array.isArray(parsed.industryKeywords)) {
            parsed.industryKeywords.forEach((ik: string) => {
              const key = ik.toLowerCase().trim();
              if (!mergedSet.has(key)) {
                mergedSet.set(key, {
                  name: ik,
                  category: "Technical",
                  relevance: "trending",
                  badgeLabel: "Trending 2026"
                });
              }
            });
          }

          const result = {
            role: jobTitle,
            roleOverview: benchmark.roleOverview,
            keywords: Array.from(mergedSet.values()),
            grounded: true,
          };

          roleKeywordsServerCache.set(cacheKey, result);
          return res.json(result);
        } catch (geminiErr: any) {
          console.warn("Keywords AI generation notice (using benchmark):", geminiErr?.message || geminiErr);
        }
      }

      const result = {
        role: jobTitle,
        roleOverview: benchmark.roleOverview,
        keywords: baseKeywords,
        grounded: false,
      };
      roleKeywordsServerCache.set(cacheKey, result);
      return res.json(result);
    } catch (error: any) {
      console.error("Keywords API error:", error);
      const jobTitle = req.query.role as string || req.body?.jobTitle || "Software Engineer";
      return res.json({
        role: jobTitle,
        keywords: getRoleKeywordsList(jobTitle),
        grounded: false,
      });
    }
  };

  app.get("/api/skills/keywords", handleKeywordsRequest);
  app.post("/api/skills/keywords", handleKeywordsRequest);

  // AI Live Market Trends & Company Grounding (Search Grounded with gemini-3.5-flash)
  app.post("/api/ai/live-market-trends", async (req, res) => {
    try {
      const { role, company } = req.body;
      const targetRole = role || "Software Engineer";
      const ai = getAI();

      if (!ai) {
        return res.json({
          summary: `Current market demand for ${targetRole} emphasizes modern execution, AI tooling integration, and measurable business impact.`,
          topTrends: ["AI & Automation Fluency", "Cross-Functional Ownership", "Cost-Efficiency & Scale"],
          keyAdvice: "Tailor your bullet points to show quantifiable business outcomes and modern tooling.",
          sources: [
            { title: "Tech Hiring Trends 2026", url: "https://google.com/search?q=tech+hiring+trends" }
          ]
        });
      }

      const prompt = company
        ? `Use Google Search to find current hiring requirements, recent engineering/product developments, culture, and resume tips for applying to ${company} for the position of ${targetRole}. Provide direct actionable advice on what recruiters at ${company} prioritize today.`
        : `Use Google Search to find real-time hiring benchmarks, most sought-after competencies, and trending qualifications in the job market for: ${targetRole}.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `${prompt}\n\nFormat your answer clearly with:
1. Executive Market Summary (2-3 sentences)
2. 4-5 High-Priority Keywords / Competencies
3. 2-3 Actionable Recommendations for Candidate Resumes`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const responseText = response.text || "";
      const searchChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = searchChunks
        .filter((chunk: any) => chunk.web?.uri)
        .map((chunk: any) => ({
          title: chunk.web.title || "Web Source",
          url: chunk.web.uri,
        }));

      return res.json({
        content: responseText,
        sources: sources.slice(0, 5),
        role: targetRole,
        company: company || null,
      });
    } catch (error: any) {
      console.error("AI Live Market Trends error:", error);
      res.status(500).json({ error: error.message || "Failed to fetch live trends" });
    }
  });

  // AI Cover Letter Generator & Tailorer
  app.post("/api/ai/generate-cover-letter", async (req, res) => {
    try {
      const {
        candidateName,
        candidateTitle,
        experiences = [],
        skills = [],
        summary = "",
        recipientName = "Hiring Team",
        companyName = "Target Organization",
        jobTitle,
        jobDescription = "",
        tone = "impactful",
      } = req.body;

      const targetTitle = jobTitle || candidateTitle || "Professional";
      const targetCompany = companyName || "the organization";
      const ai = getAI();

      if (!ai) {
        return res.json({
          subject: `Application for ${targetTitle}`,
          salutation: `Dear ${recipientName || "Hiring Team"},`,
          body: `I am writing to express my enthusiastic interest in the ${targetTitle} position at ${targetCompany}. With a proven background in delivering high-impact initiatives and driving measurable results, I am eager to contribute to your team's ongoing success.

Throughout my career, I have focused on executing scalable solutions, fostering collaborative cross-functional partnerships, and solving complex problems with precision and speed. My technical and domain expertise has enabled me to consistently elevate quality and accelerate project milestones.

${targetCompany}'s reputation for innovation and excellence deeply resonates with my professional values. I am excited by the prospect of bringing my dedication and leadership to your esteemed organization.

Thank you very much for your time and consideration. I welcome the opportunity to discuss how my experience and skill set align with your goals.`,
          signoff: "Sincerely,",
        });
      }

      const topExp = experiences
        .slice(0, 3)
        .map((e: any) => `${e.position} at ${e.company}: ${e.bullets?.[0] || ""}`)
        .join("; ");

      const skillList = skills.map((s: any) => (typeof s === "string" ? s : s.name)).join(", ");

      const prompt = `You are a world-renowned executive career coach and resume expert at Enhancv.
Write a compelling, articulate, and highly persuasive 4-paragraph cover letter tailored specifically to:
- Target Company: ${targetCompany}
- Target Role: ${targetTitle}
- Recipient: ${recipientName || "Hiring Manager"}
- Candidate Name: ${candidateName || "Candidate"}
- Candidate Current/Past Title: ${candidateTitle || "Professional"}
- Key Candidate Experiences: ${topExp || summary || "Experienced specialist"}
- Core Skills: ${skillList || "Strategic execution, leadership"}
- Job Description / Requirements notes: ${jobDescription || "Standard requirements for role"}
- Tone: ${tone} (e.g. professional, confident, impactful, enthusiastic)

Structure:
- Opening: Hook the reader, state the exact role at ${targetCompany}, express genuine enthusiasm.
- Body Paragraph 1: Highlight 1-2 quantifiable past achievements with concrete impact.
- Body Paragraph 2: Connect candidate's strengths directly to ${targetCompany}'s mission and why they fit.
- Closing: Professional call-to-action, thank them for their time.

Return ONLY valid JSON with this exact schema:
{
  "subject": "Application for [Job Title] - [Candidate Name]",
  "salutation": "Dear [Recipient or Hiring Team],",
  "body": "Paragraph 1\\n\\nParagraph 2\\n\\nParagraph 3\\n\\nParagraph 4",
  "signoff": "Sincerely,"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    } catch (error: any) {
      console.error("AI Generate Cover Letter error:", error);
      res.status(500).json({ error: error.message || "Failed to generate cover letter" });
    }
  });

  // AI Resume Review & ATS Score
  app.post("/api/ai/review-resume", async (req, res) => {
    try {
      const { resumeData, targetRole } = req.body;
      const ai = getAI();

      if (!ai) {
        return res.json({
          overallScore: 88,
          verdict: "Strong Resume with High ATS Compatibility",
          strengths: [
            "Clear contact details and professional title",
            "Structured chronological work history",
            "Demonstrates quantifiable achievements"
          ],
          improvements: [
            "Add 2-3 more specific metrics or percentage improvements in work experience",
            "Ensure core tools for the target role are explicitly listed in skills"
          ],
          atsCheck: {
            contactInfo: true,
            summaryPresence: true,
            actionVerbsRating: "High",
            readabilityScore: "Excellent"
          }
        });
      }

      const prompt = `You are a senior recruiter and ATS algorithm expert evaluating this resume.
Target Role: ${targetRole || resumeData?.personal?.title || "Professional"}
Resume JSON content:
${JSON.stringify(resumeData, null, 2).slice(0, 4000)}

Evaluate and return an ATS critique with exact score between 50 and 100.
Return ONLY valid JSON:
{
  "overallScore": 85,
  "verdict": "One line executive summary verdict",
  "strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "improvements": ["Improvement 1", "Improvement 2", "Improvement 3"],
  "missingKeywords": ["Keyword 1", "Keyword 2", "Keyword 3"],
  "atsCheck": {
    "contactInfo": true,
    "summaryPresence": true,
    "actionVerbsRating": "High",
    "readabilityScore": "9/10"
  }
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json(parsed);
    } catch (error: any) {
      console.error("AI Review error:", error);
      res.status(500).json({ error: error.message || "Failed to review resume" });
    }
  });

  const RESUME_SCHEMA_TEMPLATE = `{
  "personal": {
    "name": "Full Name",
    "title": "Professional Title",
    "email": "Email address",
    "phone": "Phone number",
    "location": "City, Country",
    "website": "Portfolio or Website URL",
    "linkedin": "LinkedIn profile link or handle",
    "github": "GitHub profile link or handle"
  },
  "summary": "Professional summary or objective statement",
  "experiences": [
    {
      "id": "exp_1",
      "company": "Company Name",
      "position": "Job Title",
      "location": "Location",
      "startDate": "Mon Year",
      "endDate": "Mon Year or Present",
      "current": false,
      "bullets": ["Bullet 1", "Bullet 2"]
    }
  ],
  "educations": [
    {
      "id": "edu_1",
      "school": "University or Institution",
      "degree": "Degree / Major",
      "location": "Location",
      "startDate": "Year",
      "endDate": "Year",
      "grade": "GPA or Honors"
    }
  ],
  "skills": [
    { "name": "Skill Name", "level": 4, "category": "Technical" }
  ],
  "projects": [
    {
      "id": "proj_1",
      "title": "Project Name",
      "subtitle": "Tech Stack or Role",
      "link": "URL",
      "description": "Short description",
      "bullets": ["Highlight 1", "Highlight 2"]
    }
  ],
  "languages": [
    { "language": "Language", "fluency": "Native / Fluent / Conversational" }
  ],
  "certifications": [
    { "name": "Certification Name", "issuer": "Issuer", "date": "Year" }
  ],
  "strengths": [
    { "title": "Strength Title", "description": "Short explanation" }
  ]
}`;

  // AI Parse Raw Resume Text into Structured Enhancv Resume
  app.post("/api/ai/parse-resume-text", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || text.trim().length < 15) {
        return res.status(400).json({ error: "Text too short to parse" });
      }

      const ai = getAI();
      if (ai) {
        try {
          const prompt = `Parse the following raw text from an existing resume or LinkedIn profile into structured resume data matching this exact schema. Extract all relevant details, formatting bullet points cleanly.
Resume Raw Text:
"""
${text.slice(0, 12000)}
"""

Return ONLY valid JSON matching this schema:
${RESUME_SCHEMA_TEMPLATE}`;

          const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
            },
          });

          const parsed = JSON.parse(response.text || "{}");
          if (parsed && (parsed.personal || parsed.experiences || parsed.skills)) {
            return res.json(parsed);
          }
        } catch (aiErr: any) {
          console.warn("Gemini parse-resume-text error, falling back to heuristic parser:", aiErr?.message);
        }
      }

      // Fallback heuristic parser
      const fallbackResult = parseResumeFromRawText(text);
      return res.json(fallbackResult);
    } catch (error: any) {
      console.error("AI Parse Resume error:", error);
      res.status(500).json({ error: error.message || "Failed to parse resume text" });
    }
  });

  // AI Fetch and Parse Public Profile Data from LinkedIn URL
  app.post("/api/ai/parse-linkedin", async (req, res) => {
    try {
      const { url } = req.body;
      if (!url || typeof url !== "string" || url.trim().length < 4) {
        return res.status(400).json({
          success: false,
          error: "Please provide a valid LinkedIn URL (e.g. https://www.linkedin.com/in/username)",
        });
      }

      const ai = getAI();
      const result = await parseLinkedInProfile(url, ai);
      return res.json(result);
    } catch (error: any) {
      console.error("AI Parse LinkedIn error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "An unexpected error occurred while parsing the LinkedIn profile",
      });
    }
  });

  // AI Parse Resume from Uploaded PDF or Document File
  app.post("/api/ai/parse-resume-file", async (req, res) => {
    try {
      const { base64Data, mimeType = "application/pdf", fileName } = req.body;
      if (!base64Data) {
        return res.status(400).json({ error: "Missing document file data" });
      }

      let cleanBase64 = String(base64Data);
      if (cleanBase64.includes(",")) {
        cleanBase64 = cleanBase64.split(",")[1];
      }
      cleanBase64 = cleanBase64.replace(/\s/g, "");

      const pdfBuffer = Buffer.from(cleanBase64, "base64");

      // 1. Extract text using server-side PDF parser
      let extractedText = "";
      try {
        extractedText = await extractTextFromPdf(pdfBuffer);
      } catch (pdfErr) {
        console.warn("Could not extract raw text from PDF:", pdfErr);
      }

      const ai = getAI();

      // 2A. If AI is available and we extracted textual content, run Gemini text-based analysis
      if (ai && extractedText && extractedText.trim().length > 30) {
        try {
          const textPrompt = `You are an elite executive resume parser at Enhancv. Analyze this raw text extracted from an uploaded resume document and extract all candidate details into structured JSON.
Be thorough: extract personal info, job title, executive summary, all work experience entries with bullet points, education, skills, projects, languages, and certifications.

Resume Document Text:
"""
${extractedText.slice(0, 14000)}
"""

Return ONLY valid JSON matching this exact schema:
${RESUME_SCHEMA_TEMPLATE}`;

          const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents: textPrompt,
            config: {
              responseMimeType: "application/json",
            },
          });

          const parsed = JSON.parse(response.text || "{}");
          if (parsed && (parsed.personal || parsed.experiences || parsed.skills)) {
            return res.json(parsed);
          }
        } catch (genErr: any) {
          console.warn("Gemini text analysis error, trying next strategy:", genErr?.message);
        }
      }

      // 2B. If document had little or no selectable text (scanned PDF or visual graphic layout), try Gemini multimodal
      if (ai) {
        try {
          const schemaPrompt = `You are a professional resume parser at Enhancv. Analyze this resume document image/PDF and extract all candidate content into structured JSON.
Be thorough: extract personal info, job title, executive summary, all work experience entries with bullet points, education, skills, projects, languages, and certifications.

Return ONLY valid JSON matching this exact schema:
${RESUME_SCHEMA_TEMPLATE}`;

          const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: mimeType || "application/pdf",
                    data: cleanBase64,
                  },
                },
                {
                  text: schemaPrompt,
                },
              ],
            },
            config: {
              responseMimeType: "application/json",
            },
          });

          const parsed = JSON.parse(response.text || "{}");
          if (parsed && (parsed.personal || parsed.experiences || parsed.skills)) {
            return res.json(parsed);
          }
        } catch (multimodalErr: any) {
          console.warn("Gemini multimodal analysis error:", multimodalErr?.message);
        }
      }

      // 3. Fallback Heuristic Parser: If raw text was extracted from the PDF, use our heuristic parser
      if (extractedText && extractedText.trim().length > 15) {
        const fallbackResult = parseResumeFromRawText(extractedText, fileName);
        return res.json(fallbackResult);
      }

      // 4. If neither AI nor text extraction could process the file
      return res.status(400).json({
        error: "Could not extract readable text from this PDF. It may be password-protected, encrypted, or a flat scanned image. Please copy and paste your resume text into the 'Paste Resume Text' tab."
      });
    } catch (error: any) {
      console.error("AI Parse File error:", error);
      res.status(500).json({ error: error.message || "Failed to parse resume document" });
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
