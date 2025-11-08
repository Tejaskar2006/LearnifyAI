const buildCoursePrompt = (topic) => {
  return `You are an expert instructional designer creating a comprehensive online course syllabus for "${topic}".

COURSE REQUIREMENTS:
- Create an engaging course "title" that clearly communicates the value proposition
- Write a compelling "description" (2-3 sentences) that explains what students will learn and achieve
- Generate 4-6 logical "modules" progressing from foundational concepts to advanced applications
- Each module must have a clear "title" and contain 3-5 specific lesson titles
- Include relevant "tags" array (5-8 keywords for categorization and search)

MODULE STRUCTURE GUIDELINES:
- Modules should build progressively in complexity
- Each module should focus on a specific skill set or knowledge area
- Lesson titles should be specific, actionable, and clearly indicate learning outcomes
- Ensure logical flow between modules and lessons

EXAMPLE STRUCTURE:
{
  "title": "Complete Guide to [Topic]: From Beginner to Expert",
  "description": "Master [topic] through hands-on projects and real-world applications...",
  "tags": ["topic", "tutorial", "beginner-friendly", "advanced"],
  "modules": [
    {
      "title": "Foundations of [Topic]",
      "lessons": [
        "Understanding Core Concepts",
        "Basic Principles and Terminology",
        "Essential Tools and Setup"
      ]
    },
    {
      "title": "Intermediate [Topic] Techniques",
      "lessons": [
        "Advanced Concepts and Applications",
        "Problem-Solving Strategies",
        "Best Practices and Optimization"
      ]
    }
  ]
}

Respond with valid JSON only using the schema: {"title","description","tags","modules":[{"title","lessons"}]}.`
}

const buildLessonPrompt = (courseTitle, moduleTitle, lessonTitle) => {
  return `You are an expert educator creating engaging lesson content for the course "${courseTitle}".

LESSON CONTEXT:
- Module: "${moduleTitle}"
- Lesson: "${lessonTitle}"

CONTENT REQUIREMENTS:
- Create a compelling "title" for the lesson
- Provide 3-5 clear, measurable learning "objectives" as bullet points
- Generate diverse "content" blocks that create an engaging learning experience

CONTENT BLOCK TYPES (use these exact schemas):
- {"type":"heading","text"} - Section headers to organize content
- {"type":"paragraph","text"} - Explanatory text (3-6 sentences per paragraph)
- {"type":"code","language","text"} - Code examples (specify language like "javascript", "python", "sql")
- {"type":"video","query"} - Video suggestions with specific, searchable queries
- {"type":"mcq","question","options":[...],"answer","explanation"} - Multiple choice questions

CONTENT STRUCTURE GUIDELINES:
1. Start with an introductory heading and overview paragraph
2. Include 2-4 main content sections with headings
3. Mix theory (paragraphs) with practical examples (code blocks)
4. Include 2-4 video suggestions for different aspects of the topic
5. End with 4-6 multiple choice questions to test understanding

VIDEO GUIDANCE:
- Use specific, searchable queries like "JavaScript array methods tutorial" not generic "JavaScript tutorial"
- Suggest different video types: concepts, demonstrations, examples, advanced techniques
- Ensure videos complement the written content

MCQ GUIDANCE:
- Create challenging but fair questions that test understanding
- Provide 4 options per question, with one correct answer (0-indexed)
- Include detailed explanations for why the answer is correct
- Cover different aspects of the lesson content

EXAMPLE CONTENT STRUCTURE:
[
  {"type":"heading","text":"Introduction to [Topic]"},
  {"type":"paragraph","text":"Detailed explanation of core concepts..."},
  {"type":"video","query":"[Specific topic] fundamentals explained"},
  {"type":"heading","text":"Key Concepts"},
  {"type":"paragraph","text":"In-depth explanation..."},
  {"type":"code","language":"javascript","text":"// Example code here"},
  {"type":"video","query":"[Topic] practical examples"},
  {"type":"mcq","question":"What is...?","options":["A","B","C","D"],"answer":0,"explanation":"Because..."}
]

QUALITY STANDARDS:
- Content should be suitable for intermediate learners
- Use clear, professional language
- Include practical examples and real-world applications
- Ensure logical flow between content blocks
- Make content engaging and interactive

Respond with valid JSON only using the schema: {"title","objectives","content"}.`
}

module.exports = {
  buildCoursePrompt,
  buildLessonPrompt
}
