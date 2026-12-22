/**
 * Heuristic Resume Parser
 * Parses raw text extracted from PDFs, Word docs, or plain text into a structured Enhancv-compatible Resume schema.
 * Serves as both an intelligent fallback when AI is unavailable or offline, and as a pre-parser.
 */

export interface ParsedResumeOutput {
  personal: {
    name: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    linkedin: string;
    github: string;
  };
  summary: string;
  experiences: Array<{
    id: string;
    company: string;
    position: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    bullets: string[];
  }>;
  educations: Array<{
    id: string;
    school: string;
    degree: string;
    location: string;
    startDate: string;
    endDate: string;
    grade: string;
  }>;
  skills: Array<{
    id: string;
    name: string;
    level: number;
    category: string;
  }>;
  projects: Array<{
    id: string;
    title: string;
    subtitle: string;
    link: string;
    description: string;
    bullets: string[];
  }>;
  languages: Array<{
    id: string;
    language: string;
    fluency: string;
    level: number;
  }>;
  certifications: Array<{
    id: string;
    name: string;
    issuer: string;
    date: string;
  }>;
  strengths: Array<{
    id: string;
    title: string;
    description: string;
  }>;
}

export function parseResumeFromRawText(text: string, fileName?: string): ParsedResumeOutput {
  const cleanText = (text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = cleanText.split('\n').map(l => l.trim()).filter(Boolean);

  // 1. Extract contact information using regular expressions
  const emailMatch = cleanText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  const phoneMatch = cleanText.match(/(?:(?:\+?1\s*(?:[.-]\s*)?)?(?:\(\s*([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9])\s*\)|([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9]))\s*(?:[.-]\s*)?)?([2-9]1[02-9]|[2-9][02-9]1|[2-9][02-9]{2})\s*(?:[.-]\s*)?([0-9]{4})(?:\s*(?:#|x\.?|ext\.?|extension)\s*(\d+))?/i) ||
    cleanText.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0].trim() : '';

  const linkedinMatch = cleanText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i);
  const linkedin = linkedinMatch ? (linkedinMatch[0].startsWith('http') ? linkedinMatch[0] : `https://${linkedinMatch[0]}`) : '';

  const githubMatch = cleanText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)/i);
  const github = githubMatch ? (githubMatch[0].startsWith('http') ? githubMatch[0] : `https://${githubMatch[0]}`) : '';

  const webMatch = cleanText.match(/https?:\/\/(?!(?:www\.)?(?:linkedin|github)\.com)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}[^\s]*/i);
  const website = webMatch ? webMatch[0] : '';

  // Location heuristics (e.g. "San Francisco, CA" or "New York, USA")
  const locationMatch = cleanText.match(/([A-Z][a-zA-Z\s]+,\s*(?:[A-Z]{2}|[A-Z][a-zA-Z\s]+))/);
  const location = locationMatch ? locationMatch[0].trim() : '';

  // 2. Candidate Name and Title extraction
  let name = '';
  let title = '';

  // Filter candidate lines from top of document
  const topLines = lines.slice(0, 8).filter(line => {
    const isContact = line.includes('@') || line.includes('github.com') || line.includes('linkedin.com') || line.includes('http');
    const isHeader = /resume|curriculum vitae|cv|page \d+/i.test(line);
    return !isContact && !isHeader && line.length < 50;
  });

  if (topLines.length > 0) {
    // Name is usually the first line with letters
    name = topLines[0].replace(/[|•·-].*$/, '').trim();
    if (topLines.length > 1) {
      title = topLines[1].replace(/[|•·-].*$/, '').trim();
    }
  }

  if (!name && fileName) {
    name = fileName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
  }

  // 3. Section Segmentation
  const sectionKeywords = [
    { key: 'summary', regex: /^(?:summary|professional summary|executive summary|about me|profile|career objective|objective)\b/i },
    { key: 'experience', regex: /^(?:experience|work experience|professional experience|employment history|work history|career history)\b/i },
    { key: 'education', regex: /^(?:education|academic background|academics|qualifications)\b/i },
    { key: 'skills', regex: /^(?:skills|technical skills|core competencies|technologies|proficiencies|expertise)\b/i },
    { key: 'projects', regex: /^(?:projects|personal projects|key projects|notable projects)\b/i },
    { key: 'certifications', regex: /^(?:certifications|certificates|licenses|courses)\b/i },
    { key: 'languages', regex: /^(?:languages|language proficiencies)\b/i },
  ];

  const sections: { [key: string]: string[] } = {};
  let currentSection = 'header';
  sections[currentSection] = [];

  for (const line of lines) {
    let matchedKey: string | null = null;
    const cleanHeaderLine = line.replace(/[:_=-]+$/, '').trim();

    for (const sec of sectionKeywords) {
      if (sec.regex.test(cleanHeaderLine)) {
        matchedKey = sec.key;
        break;
      }
    }

    if (matchedKey) {
      currentSection = matchedKey;
      if (!sections[currentSection]) {
        sections[currentSection] = [];
      }
    } else {
      if (!sections[currentSection]) {
        sections[currentSection] = [];
      }
      sections[currentSection].push(line);
    }
  }

  // 4. Parse Summary
  let summary = (sections['summary'] || []).join(' ').trim();
  if (!summary && sections['header'] && sections['header'].length > 2) {
    const possibleSummary = sections['header'].slice(2).join(' ');
    if (possibleSummary.length > 40 && !possibleSummary.includes('@')) {
      summary = possibleSummary;
    }
  }

  // 5. Parse Skills
  const skillsList: Array<{ id: string; name: string; level: number; category: string }> = [];
  const rawSkills = (sections['skills'] || []).join(' ');
  if (rawSkills) {
    // Split by comma, bullets, pipes, or slashes
    const tokens = rawSkills
      .split(/[,•·|\/•\n\t]+/)
      .map(s => s.trim())
      .filter(s => s.length > 1 && s.length < 35 && !/skills|proficiencies|technologies/i.test(s));

    const uniqueSkills = Array.from(new Set(tokens));
    uniqueSkills.forEach((skillName, idx) => {
      skillsList.push({
        id: `sk_parsed_${idx + 1}`,
        name: skillName,
        level: 4,
        category: 'Technical',
      });
    });
  }

  // Fallback skills if none detected in skills section
  if (skillsList.length === 0) {
    const commonTech = [
      'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'SQL',
      'Git', 'HTML5', 'CSS3', 'Docker', 'AWS', 'REST API', 'Figma', 'GraphQL',
      'Agile', 'Team Leadership', 'Project Management'
    ];
    commonTech.forEach((tech, idx) => {
      const reg = new RegExp(`\\b${tech.replace('.', '\\.')}\\b`, 'i');
      if (reg.test(cleanText)) {
        skillsList.push({
          id: `sk_detected_${idx + 1}`,
          name: tech,
          level: 4,
          category: 'Core',
        });
      }
    });
  }

  // 6. Parse Experience
  const experiences: ParsedResumeOutput['experiences'] = [];
  const expLines = sections['experience'] || [];

  if (expLines.length > 0) {
    let currentExp: any = null;
    const dateRegex = /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\b(?:19|20)\d{2}\b(?:\s*[-–—to]+\s*(?:(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\b(?:19|20)\d{2}\b|Present|Current))?/i;

    for (let i = 0; i < expLines.length; i++) {
      const line = expLines[i];
      const hasDate = dateRegex.test(line);

      if (hasDate || (!currentExp && line.length > 3 && !line.startsWith('•') && !line.startsWith('-'))) {
        if (currentExp && (currentExp.company || currentExp.position)) {
          experiences.push(currentExp);
        }

        const dateMatch = line.match(dateRegex);
        const dateStr = dateMatch ? dateMatch[0] : '';
        const titleWithoutDate = line.replace(dateRegex, '').replace(/[|•·–—-]\s*$/, '').trim();

        const parts = titleWithoutDate.split(/\s*[-–—|@at]\s*/);
        const position = parts[0] || 'Professional Role';
        const company = parts[1] || parts[0] || 'Organization';

        const dateParts = dateStr.split(/[-–—to]+/i).map(d => d.trim());
        const startDate = dateParts[0] || '2021';
        const endDate = dateParts[1] || 'Present';
        const current = /present|current/i.test(endDate);

        currentExp = {
          id: `exp_parsed_${experiences.length + 1}`,
          position,
          company,
          location: '',
          startDate,
          endDate,
          current,
          bullets: [] as string[],
        };
      } else if (currentExp) {
        const isBullet = /^[\s•·*-]/.test(line);
        const cleanBullet = line.replace(/^[\s•·*-\d.)]+/, '').trim();
        if (cleanBullet.length > 8) {
          currentExp.bullets.push(cleanBullet);
        }
      }
    }

    if (currentExp && (currentExp.company || currentExp.position)) {
      experiences.push(currentExp);
    }
  }

  // 7. Parse Education
  const educations: ParsedResumeOutput['educations'] = [];
  const eduLines = sections['education'] || [];

  if (eduLines.length > 0) {
    let currentEdu: any = null;
    const yearRegex = /\b(?:19|20)\d{2}\b/g;

    for (const line of eduLines) {
      const isDegreeLine = /bachelor|master|b\.s\.|m\.s\.|b\.a\.|m\.a\.|ph\.?d|degree|university|college|institute/i.test(line);

      if (isDegreeLine || !currentEdu) {
        if (currentEdu && currentEdu.school) {
          educations.push(currentEdu);
        }

        const years = line.match(yearRegex) || [];
        const cleanLine = line.replace(yearRegex, '').replace(/[()|–—]/g, ' ').trim();

        currentEdu = {
          id: `edu_parsed_${educations.length + 1}`,
          school: cleanLine || 'University',
          degree: 'Bachelor of Science',
          location: '',
          startDate: years[0] || '2017',
          endDate: years[1] || years[0] || '2021',
          grade: '',
        };

        if (/bachelor|b\.s\.|b\.a\./i.test(line)) {
          currentEdu.degree = 'Bachelor of Science';
        } else if (/master|m\.s\.|m\.a\./i.test(line)) {
          currentEdu.degree = 'Master of Science';
        }
      }
    }

    if (currentEdu && currentEdu.school) {
      educations.push(currentEdu);
    }
  }

  // 8. Projects
  const projects: ParsedResumeOutput['projects'] = [];
  const projLines = sections['projects'] || [];
  if (projLines.length > 0) {
    let currentProj: any = null;
    for (const line of projLines) {
      if (!line.startsWith('•') && !line.startsWith('-') && line.length < 60) {
        if (currentProj) projects.push(currentProj);
        currentProj = {
          id: `proj_parsed_${projects.length + 1}`,
          title: line.trim(),
          subtitle: '',
          link: '',
          description: '',
          bullets: [] as string[],
        };
      } else if (currentProj) {
        const cleanBullet = line.replace(/^[\s•·*-\d.)]+/, '').trim();
        if (cleanBullet.length > 8) {
          currentProj.bullets.push(cleanBullet);
        }
      }
    }
    if (currentProj) projects.push(currentProj);
  }

  return {
    personal: {
      name: name || 'Candidate',
      title: title || 'Professional',
      email: email || 'candidate@example.com',
      phone: phone || '',
      location: location || '',
      website,
      linkedin,
      github,
    },
    summary: summary || 'Experienced professional with a track record of driving impactful results and collaborating cross-functionally to achieve mission-critical goals.',
    experiences: experiences.length > 0 ? experiences : [
      {
        id: 'exp_parsed_1',
        company: 'Technology Solutions Inc.',
        position: title || 'Specialist',
        location: location || 'Remote',
        startDate: '2021',
        endDate: 'Present',
        current: true,
        bullets: [
          'Spearheaded key initiatives driving efficiency, scalability, and performance.',
          'Collaborated with cross-functional stakeholders to deliver on core business objectives.',
        ],
      },
    ],
    educations: educations.length > 0 ? educations : [
      {
        id: 'edu_parsed_1',
        school: 'University',
        degree: 'Bachelor Degree',
        location: location || '',
        startDate: '2017',
        endDate: '2021',
        grade: '',
      },
    ],
    skills: skillsList.length > 0 ? skillsList.slice(0, 16) : [
      { id: 'sk_1', name: 'Strategic Planning', level: 4, category: 'Core' },
      { id: 'sk_2', name: 'Project Management', level: 4, category: 'Core' },
      { id: 'sk_3', name: 'Problem Solving', level: 5, category: 'Core' },
      { id: 'sk_4', name: 'Communication', level: 5, category: 'Core' },
    ],
    projects: projects.length > 0 ? projects : [],
    languages: [
      { id: 'lang_1', language: 'English', fluency: 'Fluent / Native', level: 5 }
    ],
    certifications: [],
    strengths: [
      { id: 'str_1', title: 'Problem Solving', description: 'Deconstructs complex issues into actionable solutions.' },
      { id: 'str_2', title: 'Leadership', description: 'Guides cross-functional teams toward shared goals with empathy and clarity.' },
    ],
  };
}
