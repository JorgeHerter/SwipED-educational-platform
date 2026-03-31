import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import { useState } from 'react'

interface Props {
  onLogin: (name: string, email: string) => void  // ← added email
}

export default function LoginScreen({ onLogin }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const handleLogin = () => {
    if (!name.trim() || !email.trim()) {
      setError('Please fill in both fields.')
      return
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    onLogin(name.trim(), email.trim())  // ← added email.trim()
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#000' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>

        <View style={{
          width: 90, height: 90, backgroundColor: '#FFD700',
          borderRadius: 45, marginBottom: 24,
          justifyContent: 'center', alignItems: 'center'
        }}>
          <Text style={{ fontSize: 40 }}>🐍</Text>
        </View>

        <Text style={{ color: '#FFD700', fontSize: 13, fontWeight: 'bold', letterSpacing: 3, marginBottom: 4 }}>
          Swip.ED Online Educational Platform
        </Text>
        <Text style={{ color: 'white', fontSize: 26, fontWeight: 'bold', marginBottom: 8 }}>
          Welcome Back
        </Text>
        <Text style={{ color: '#555', fontSize: 14, marginBottom: 40, textAlign: 'center' }}>
          Sign in to continue your learning journey
        </Text>

        <View style={{ width: '100%', marginBottom: 16 }}>
          <Text style={{ color: '#aaa', fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>YOUR NAME</Text>
          <TextInput
            value={name}
            onChangeText={(t) => { setName(t); setError('') }}
            placeholder="e.g. Jorge"
            placeholderTextColor="#444"
            style={{
              backgroundColor: '#111', color: 'white',
              fontSize: 16, padding: 14, borderRadius: 8,
              borderWidth: 1, borderColor: name ? '#FFD700' : '#333'
            }}
          />
        </View>

        <View style={{ width: '100%', marginBottom: 24 }}>
          <Text style={{ color: '#aaa', fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>EMAIL</Text>
          <TextInput
            value={email}
            onChangeText={(t) => { setEmail(t); setError('') }}
            placeholder="you@example.com"
            placeholderTextColor="#444"
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              backgroundColor: '#111', color: 'white',
              fontSize: 16, padding: 14, borderRadius: 8,
              borderWidth: 1, borderColor: email ? '#FFD700' : '#333'
            }}
          />
        </View>

        {error ? (
          <Text style={{ color: '#FF4444', fontSize: 13, marginBottom: 16 }}>{error}</Text>
        ) : null}

        <TouchableOpacity
          style={{
            width: '100%', backgroundColor: '#FFD700',
            padding: 16, borderRadius: 8, alignItems: 'center'
          }}
          onPress={handleLogin}
        >
          <Text style={{ color: 'black', fontWeight: 'bold', fontSize: 18 }}>
            START LEARNING ⚡️
          </Text>
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
  )
}