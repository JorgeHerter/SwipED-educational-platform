export type MediaType = 'youtube' | 'video' | 'image' | 'text'
export type Language = 'python' | 'javascript' | 'typescript' | 'java' | 'cpp'

export interface Lesson {
  id: number
  title: string
  subtitle: string
  language: Language
  mediaType: MediaType
  videoId?: string
  mediaUrl?: string
  description?: string
  assignmentTask: string
}

export const LANGUAGE_EXAMPLES: Record<Language, string> = {
  python:     "# print('Hello World!')",
  javascript: "// console.log('Hello World!')",
  typescript: "// console.log('Hello World!')",
  java:       '// System.out.println("Hello World!");',
  cpp:        '// std::cout << "Hello World!";',
}

export const LANGUAGE_EMOJIS: Record<Language, string> = {
  python: '🐍',
  javascript: '🌐',
  typescript: '💙',
  java: '☕',
  cpp: '⚡',
}

export const LESSONS: Lesson[] = [
  {
    id: 1,
    title: 'Lesson 1',
    subtitle: 'Master the print command',
    language: 'python',
    mediaType: 'youtube',
    videoId: 'https://www.youtube.com/shorts/MqTH9_PvRVs',
    description: 'Watch the video, then write your own print statement below.',
    assignmentTask: 'Print a message to the console',
  },
  {
    id: 2,
    title: 'Lesson 2',
    subtitle: 'Variables in Python',
    language: 'python',
    mediaType: 'text',
    description: 'A variable stores a value. Example:\nname = "Alice"\nprint(name)\n\nYou can store numbers, text, and more.',
    assignmentTask: 'Create a variable and print its value',
  },
  {
    id: 3,
    title: 'Lesson 3',
    subtitle: 'Hello World in JavaScript',
    language: 'javascript',
    mediaType: 'youtube',
    videoId: 'W6NZfCO5SIk',
    description: 'Watch the video, then try it yourself.',
    assignmentTask: 'Print Hello World using console.log',
  },
]