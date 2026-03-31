import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native'
import { useState, useEffect } from 'react'
import { LANGUAGE_EMOJIS, LANGUAGE_EXAMPLES, Lesson } from '../lessons'
import UniversalPlayer from '../components/UniversalPlayer'

const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
type Level = typeof LEVELS[number]

const LEVEL_COLORS: Record<Level, string> = {
  beginner: '#00FF00',
  intermediate: '#FFD700',
  advanced: '#FF4444',
}

interface Props {
  lesson: Lesson
  studentName: string
  studentEmail: string
  onBack: () => void
}

export default function LessonScreen({ lesson, studentName, studentEmail, onBack }: Props) {
  const [level, setLevel] = useState<Level>('beginner')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/grades/${studentEmail}`)
      const data = await res.json()
      const lessonHistory = data.filter((g: any) => g.lesson_id === lesson.id)
      setHistory(lessonHistory)
    } catch (e) {
      console.log('Could not fetch history')
    }
  }

  const handleRunCode = async () => {
    if (!code.trim()) {
      setResult({ score: 0, feedback: "✏️ Write your code first before submitting!" })
      return
    }
    setLoading(true)
    try {
      const response = await fetch('http://127.0.0.1:8000/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_name: studentName,
          student_email: studentEmail,
          lesson_id: lesson.id,
          lesson_title: lesson.title,
          student_code: code,
          assignment_task: lesson.assignmentTask,
          level,
          language: lesson.language,
        }),
      })
      const data = await response.json()
      setResult(data)
      fetchHistory()
    } catch (e) {
      setResult({ score: 0, feedback: "Backend unreachable. Check your terminal!" })
    }
    setLoading(false)
  }

  const renderMedia = () => {
    if (lesson.mediaType === 'text') {
      return (
        <View style={{ backgroundColor: '#111', borderRadius: 10, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#333' }}>
          <Text style={{ color: '#FFD700', fontSize: 12, fontWeight: 'bold', marginBottom: 8 }}>LESSON</Text>
          <Text style={{ color: '#ccc', fontFamily: 'monospace', fontSize: 14, lineHeight: 22 }}>
            {lesson.description}
          </Text>
        </View>
      )
    }
    return <UniversalPlayer url={lesson.videoId || lesson.mediaUrl} type={lesson.mediaType} />
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {!showEditor ? (
        <ScrollView contentContainerStyle={{ padding: 20 }}>

          <TouchableOpacity
            onPress={onBack}
            style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 20 }}
          >
            <Text style={{ color: '#FFD700', fontSize: 16 }}>‹ </Text>
            <Text style={{ color: '#FFD700', fontSize: 14 }}>Dashboard</Text>
          </TouchableOpacity>

          <Text style={{ color: 'white', fontSize: 26, fontWeight: 'bold', marginBottom: 4 }}>
            {lesson.title}
          </Text>
          <Text style={{ color: '#aaa', fontSize: 16, marginBottom: 16 }}>
            {lesson.subtitle}
          </Text>

          {renderMedia()}

          {lesson.mediaType !== 'text' && lesson.description && (
            <Text style={{ color: '#666', fontSize: 13, marginBottom: 16, lineHeight: 20 }}>
              {lesson.description}
            </Text>
          )}

          <View style={{ backgroundColor: '#111', borderRadius: 10, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#222' }}>
            <Text style={{ color: '#FFD700', fontSize: 11, fontWeight: 'bold', letterSpacing: 2, marginBottom: 8 }}>EXAMPLE</Text>
            <Text style={{ color: '#aaa', fontFamily: 'monospace', fontSize: 14 }}>
              {LANGUAGE_EXAMPLES[lesson.language]}
            </Text>
            <Text style={{ color: '#555', fontSize: 12, marginTop: 10 }}>
              {studentName}, now you try — tap Practice Now!
            </Text>
          </View>

          {/* Past attempts */}
          {history.length > 0 && (
            <View style={{ marginBottom: 20 }}>
              <Text style={{ color: '#aaa', fontSize: 11, fontWeight: 'bold', letterSpacing: 3, marginBottom: 12 }}>
                YOUR ATTEMPTS
              </Text>
              {history.slice(0, 3).map((g, i) => (
                <View key={g.id} style={{
                  backgroundColor: '#111', borderRadius: 8, padding: 12,
                  marginBottom: 8, borderWidth: 1,
                  borderColor: g.score >= 80 ? '#00FF00' : '#FF4444'
                }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: '#555', fontSize: 12 }}>
                      {new Date(g.submitted_at).toLocaleDateString()}
                    </Text>
                    <Text style={{ color: '#FFD700', fontWeight: 'bold' }}>{g.score}/100</Text>
                  </View>
                  <Text style={{ color: '#666', fontSize: 12, marginTop: 4 }}>{g.feedback}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            style={{ backgroundColor: '#FFD700', padding: 16, borderRadius: 8, alignItems: 'center' }}
            onPress={() => setShowEditor(true)}
          >
            <Text style={{ color: 'black', fontWeight: 'bold', fontSize: 18 }}>PRACTICE NOW ⚡️</Text>
          </TouchableOpacity>

        </ScrollView>
      ) : (
        <ScrollView style={{ backgroundColor: '#1a1a1a', padding: 20 }}>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ color: 'white', fontSize: 22, fontWeight: 'bold' }}>
              {LANGUAGE_EMOJIS[lesson.language]} Editor
            </Text>
            <TouchableOpacity onPress={() => { setShowEditor(false); setResult(null) }}>
              <Text style={{ color: '#555', fontSize: 14 }}>✕ close</Text>
            </TouchableOpacity>
          </View>

          <View style={{ backgroundColor: '#111', borderRadius: 8, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#222' }}>
            <Text style={{ color: '#555', fontSize: 11, marginBottom: 2 }}>TASK</Text>
            <Text style={{ color: '#aaa', fontSize: 14 }}>{lesson.assignmentTask}</Text>
            <Text style={{ color: '#555', fontSize: 11, marginTop: 8, marginBottom: 2 }}>EXAMPLE</Text>
            <Text style={{ color: '#666', fontFamily: 'monospace', fontSize: 13 }}>
              {LANGUAGE_EXAMPLES[lesson.language]}
            </Text>
          </View>

          <Text style={{ color: '#aaa', fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>LEVEL</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {LEVELS.map((l) => (
              <TouchableOpacity
                key={l}
                style={{
                  flex: 1, padding: 8, borderRadius: 6, alignItems: 'center',
                  backgroundColor: level === l ? LEVEL_COLORS[l] : '#333'
                }}
                onPress={() => setLevel(l)}
              >
                <Text style={{ color: level === l ? 'black' : 'white', fontWeight: 'bold', fontSize: 12, textTransform: 'capitalize' }}>
                  {l}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={{ color: '#aaa', fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>YOUR CODE</Text>
          <TextInput
            value={code}
            onChangeText={setCode}
            multiline
            placeholder={`Write your ${lesson.language} code here...`}
            placeholderTextColor="#444"
            style={{
              backgroundColor: '#000', color: '#FFD700',
              fontSize: 16, height: 200, borderWidth: 1,
              borderColor: code.trim() ? '#FFD700' : '#333',
              borderRadius: 8, padding: 12, marginBottom: 12,
              fontFamily: 'monospace'
            }}
          />

          <TouchableOpacity
            style={{
              backgroundColor: code.trim() ? '#FFD700' : '#333',
              padding: 16, borderRadius: 8, alignItems: 'center'
            }}
            onPress={handleRunCode}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="black" />
              : <Text style={{ color: code.trim() ? 'black' : '#555', fontWeight: 'bold', fontSize: 16 }}>
                  SUBMIT CODE
                </Text>
            }
          </TouchableOpacity>

          {result && (
            <View style={{
              marginTop: 20, padding: 15, borderRadius: 10,
              backgroundColor: '#222', borderWidth: 1,
              borderColor: result.score >= 80 ? '#00FF00' : '#FF4444',
              marginBottom: 40
            }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: 'white', fontWeight: 'bold' }}>Result:</Text>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Text style={{ color: '#aaa', fontSize: 12 }}>{LANGUAGE_EMOJIS[lesson.language]}</Text>
                  <Text style={{ color: LEVEL_COLORS[result.level as Level] ?? '#FFD700', fontSize: 12, textTransform: 'capitalize' }}>
                    {result.level}
                  </Text>
                  <Text style={{ color: '#FFD700', fontWeight: 'bold' }}>{result.score}/100</Text>
                </View>
              </View>
              <Text style={{ color: '#ccc', marginTop: 10, fontSize: 14 }}>
                {result.feedback}
              </Text>
            </View>
          )}

        </ScrollView>
      )}
    </View>
  )
}