// File: /services/aiService.js

const ApiError = require('../utils/ApiError');

let openai;
try {
  if (process.env.OPENAI_API_KEY) {
    const { Configuration, OpenAIApi } = require('openai');
    const configuration = new Configuration({ apiKey: process.env.OPENAI_API_KEY });
    openai = new OpenAIApi(configuration);
  }
} catch (err) {
  // openai package not installed
}

const parseTaskFromText = async (naturalLanguage) => {
  // ---------- OpenAI parsing ----------
  if (openai) {
    try {
      const prompt = `Extract task details from the following text and return a JSON object with fields: title, description, dueDate (ISO format), priority (high/medium/low), tags (array). If missing, omit fields. Text: "${naturalLanguage}"`;
      const response = await openai.createChatCompletion({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200,
        temperature: 0.3,
      });
      const content = response.data.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      throw new ApiError(500, 'AI parsing failed');
    }
  }

  // ---------- Enhanced mock parser (no OpenAI) ----------
  let title = naturalLanguage;
  let description = naturalLanguage;
  let dueDate = null;
  let priority = 'medium';
  let tags = [];

  // 1. Extract due date: patterns like "due May 15", "by Friday", "due 15/05/2026"
  const duePhrases = [
    // "due May 15" / "due May 15, 2026"
    /(?:due|by)\s+([A-Z][a-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{4})/i,
    // "due 15/05/2026" or "due 2026-05-15"
    /(?:due|by)\s+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/,
    // "due 2026-05-15"
    /(?:due|by)\s+(\d{4}-\d{2}-\d{2})/i,
  ];

  for (const regex of duePhrases) {
    const match = naturalLanguage.match(regex);
    if (match) {
      let dateStr = match[1].replace(/(st|nd|rd|th),?/, '');
      const parsedDate = new Date(dateStr);
      if (!isNaN(parsedDate)) {
        dueDate = parsedDate.toISOString();
        // Remove the matched due phrase from title to keep it clean
        title = title.replace(match[0], '').trim();
        break;
      }
    }
  }

  // If still no date, try simple "May 15" alone (assume current year)
  if (!dueDate) {
    const simpleDateMatch = naturalLanguage.match(/([A-Z][a-z]+\s+\d{1,2})/);
    if (simpleDateMatch) {
      const fullDate = simpleDateMatch[1] + ', ' + new Date().getFullYear();
      const parsedDate = new Date(fullDate);
      if (!isNaN(parsedDate)) {
        dueDate = parsedDate.toISOString();
        title = title.replace(simpleDateMatch[1], '').trim();
      }
    }
  }

  // 2. Extract priority
  if (/high\s*priority/i.test(naturalLanguage)) priority = 'high';
  else if (/low\s*priority/i.test(naturalLanguage)) priority = 'low';

  // 3. Extract tags: "tag it as frontend and bug", "tags: frontend, bug", "tag: design"
  const tagMatch = naturalLanguage.match(/(?:tag(?: it)? as|tags?:\s*)(.+)/i);
  if (tagMatch) {
    tags = tagMatch[1].split(/[,&]| and /).map(t => t.trim()).filter(Boolean);
    title = title.replace(tagMatch[0], '').trim();
  }

  // 4. Clean up title – remove any excess punctuation / extra spaces
  title = title.replace(/[,;]$/, '').trim();
  // If title is empty after cleaning, use first 70 chars of original text
  if (!title) title = naturalLanguage.substring(0, 70);

  return {
    title: title.length > 100 ? title.substring(0, 100) + '…' : title,
    description,
    dueDate,
    priority,
    tags,
  };
};

const summarizeTask = async (task) => {
  if (openai) {
    try {
      const prompt = `Summarize this task briefly: "${task.title}: ${task.description}". Return a one sentence summary.`;
      const response = await openai.createChatCompletion({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 50,
        temperature: 0.5,
      });
      return response.data.choices[0].message.content;
    } catch (error) {
      throw new ApiError(500, 'AI summarization failed');
    }
  } else {
    return `Task summary: ${task.title} - ${task.description?.substring(0, 100)}`;
  }
};

module.exports = { parseTaskFromText, summarizeTask };