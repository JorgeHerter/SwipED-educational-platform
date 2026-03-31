import { View, Text, TouchableOpacity, ScrollView } from 'react-native'
import { useState, useEffect } from 'react'
import { LESSONS, LANGUAGE_EMOJIS, Lesson } from '../lessons'

interface Props {
  studentName: string
  studentEmail: string
  onSelectLesson: (lesson: Lesson) => void
  onLogout: () => void
}

export default function DashboardScreen({ studentName, studentEmail, onSelectLesson, onLogout }: Props){

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <ScrollView contentContainerStyle={{ padding: 24 }}>

        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 24 }}>
          <View>
            <Text style={{ color: '#FFD700', fontSize: 12, fontWeight: 'bold', letterSpacing: 3 }}>
              Swip.ED Online Educational Platform
            </Text>
            <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold', marginTop: 4 }}>
              Hey {studentName} 👋
            </Text>
            <Text style={{ color: '#555', fontSize: 14, marginTop: 2 }}>
              Ready to keep learning?
            </Text>
          </View>
          <TouchableOpacity
            onPress={onLogout}
            style={{ backgroundColor: '#111', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#333' }}
          >
            <Text style={{ color: '#555', fontSize: 13 }}>Log out</Text>
          </TouchableOpacity>
        </View>

        {/* Stats row */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 28 }}>
          <View style={{ flex: 1, backgroundColor: '#111', borderRadius: 10, padding: 16, borderWidth: 1, borderColor: '#222' }}>
            <Text style={{ color: '#555', fontSize: 11, letterSpacing: 2 }}>LESSONS</Text>
            <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', marginTop: 4 }}>{LESSONS.length}</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: '#111', borderRadius: 10, padding: 16, borderWidth: 1, borderColor: '#222' }}>
            <Text style={{ color: '#555', fontSize: 11, letterSpacing: 2 }}>LANGUAGES</Text>
            <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', marginTop: 4 }}>
              {new Set(LESSONS.map(l => l.language)).size}
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: '#111', borderRadius: 10, padding: 16, borderWidth: 1, borderColor: '#222' }}>
            <Text style={{ color: '#555', fontSize: 11, letterSpacing: 2 }}>STREAK</Text>
            <Text style={{ color: '#FFD700', fontSize: 28, fontWeight: 'bold', marginTop: 4 }}>🔥 1</Text>
          </View>
        </View>

        <Text style={{ color: '#aaa', fontSize: 11, fontWeight: 'bold', letterSpacing: 3, marginBottom: 16 }}>
          ALL LESSONS
        </Text>

        {LESSONS.map((lesson) => (
          <TouchableOpacity
            key={lesson.id}
            onPress={() => onSelectLesson(lesson)}
            style={{
              backgroundColor: '#111', borderRadius: 12, padding: 18,
              marginBottom: 12, borderWidth: 1, borderColor: '#222',
              flexDirection: 'row', alignItems: 'center', gap: 16
            }}
          >
            <View style={{
              width: 48, height: 48, borderRadius: 24,
              backgroundColor: '#000', borderWidth: 1, borderColor: '#333',
              justifyContent: 'center', alignItems: 'center'
            }}>
              <Text style={{ fontSize: 22 }}>{LANGUAGE_EMOJIS[lesson.language]}</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                {lesson.title}
              </Text>
              <Text style={{ color: '#555', fontSize: 13, marginTop: 2 }}>
                {lesson.subtitle}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <View style={{ backgroundColor: '#1a1a1a', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 }}>
                  <Text style={{ color: '#aaa', fontSize: 11, textTransform: 'capitalize' }}>
                    {lesson.language}
                  </Text>
                </View>
                <View style={{ backgroundColor: '#1a1a1a', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 }}>
                  <Text style={{ color: '#aaa', fontSize: 11, textTransform: 'capitalize' }}>
                    {lesson.mediaType === 'youtube' ? '▶ video' : lesson.mediaType}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={{ color: '#333', fontSize: 20 }}>›</Text>
          </TouchableOpacity>
        ))}

      </ScrollView>
    </View>
  )
}