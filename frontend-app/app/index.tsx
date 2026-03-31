import { useState } from 'react'
import LoginScreen from '../screens/LoginScreen'
import DashboardScreen from '../screens/DashboardScreen'
import LessonScreen from '../screens/LessonScreen'
import { Lesson } from '../lessons'

type Screen = 'login' | 'dashboard' | 'lesson'

export default function App() {
  const [screen, setScreen] = useState<Screen>('login')
  const [studentName, setStudentName] = useState<string | null>(null)
  const [studentEmail, setStudentEmail] = useState<string | null>(null)
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null)

  if (screen === 'login') {
    return (
      <LoginScreen
        onLogin={(name, email) => {
          setStudentName(name)
          setStudentEmail(email)
          setScreen('dashboard')
        }}
      />
    )
  }

  if (screen === 'dashboard') {
    return (
      <DashboardScreen
        studentName={studentName || 'Student'}
        studentEmail={studentEmail || ''}
        onSelectLesson={(lesson) => {
          setActiveLesson(lesson)
          setScreen('lesson')
        }}
        onLogout={() => {
          setStudentName(null)
          setStudentEmail(null)
          setScreen('login')
        }}
      />
    )
  }

  return (
    <LessonScreen
      lesson={activeLesson!}
      studentName={studentName || 'Student'}
      studentEmail={studentEmail || ''}
      onBack={() => setScreen('dashboard')}
    />
  )
}