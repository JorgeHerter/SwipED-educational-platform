import { YStack, H1, Button, TextArea, Text, Spinner, Sheet, XStack } from 'tamagui'
import { useState } from 'react'

const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
type Level = typeof LEVELS[number]

const LEVEL_COLORS: Record<Level, string> = {
  beginner: '#00FF00',
  intermediate: '#FFD700',
  advanced: '#FF4444',
}

export function HomeScreen() {
  const [code, setCode] = useState("print('Testing my AI school!')")
  const [loading, setLoading] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [level, setLevel] = useState<Level>('beginner')

  const handleRunCode = async () => {
    setLoading(true)
    try {
      const response = await fetch('http://127.0.0.1:8000/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          student_code: code, 
          assignment_task: "Print a message to the console",
          level, // ← sends the selected level to your backend
        }),
      })
      const data = await response.json()
      setResult(data)
    } catch (e) {
      setResult({ score: 0, feedback: "Backend unreachable. Check your terminal!" })
    }
    setLoading(false)
  }

  return (
    <YStack flex={1} backgroundColor="#000">
      
      {/* HERO SECTION */}
      <YStack flex={1} justifyContent="center" alignItems="center" padding={20}>
        <YStack 
          width={100} 
          height={100} 
          backgroundColor="#FFD700" 
          borderRadius={50} 
          marginBottom={20}
          justifyContent="center"
          alignItems="center"
        >
          <Text fontSize={40}>🐍</Text>
        </YStack>
        <H1 color="white" textAlign="center">Lesson 1</H1>
        <Text color="#aaa" textAlign="center" fontSize={18}>
          Master the Python 'print' command.
        </Text>
      </YStack>

      {/* ACTION BUTTON */}
      <YStack padding={20} backgroundColor="#111">
        <Button 
          size="$5" 
          backgroundColor="#FFD700" 
          onPress={() => setShowEditor(true)}
        >
          <Text color="black" fontWeight="bold">PRACTICE NOW ⚡️</Text>
        </Button>
      </YStack>

      {/* CODING DRAWER */}
      <Sheet 
        open={showEditor} 
        onOpenChange={setShowEditor} 
        snapPoints={[85]} 
        modal
      >
        <Sheet.Overlay />
        <Sheet.Frame padding={20} backgroundColor="#1a1a1a">
          <Sheet.Handle />
          
          <Text color="white" fontSize={22} fontWeight="bold" marginBottom={12}>
            Python Editor
          </Text>

          {/* LEVEL SELECTOR */}
          <XStack gap={8} marginBottom={12}>
            {LEVELS.map((l) => (
              <Button
                key={l}
                size="$2"
                flex={1}
                backgroundColor={level === l ? LEVEL_COLORS[l] : '#333'}
                onPress={() => setLevel(l)}
              >
                <Text 
                  color={level === l ? 'black' : 'white'} 
                  fontWeight="bold"
                  textTransform="capitalize"
                  fontSize={12}
                >
                  {l}
                </Text>
              </Button>
            ))}
          </XStack>
          
          <TextArea
            value={code}
            onChangeText={setCode}
            backgroundColor="#000"
            color="#FFD700"
            fontSize={16}
            height={200}
            borderWidth={1}
            borderColor="#333"
            marginBottom={12}
          />

          <Button 
            backgroundColor="#FFD700" 
            onPress={handleRunCode}
            disabled={loading}
          >
            {loading 
              ? <Spinner color="black" /> 
              : <Text color="black" fontWeight="bold">SUBMIT CODE</Text>
            }
          </Button>

          {/* RESULTS */}
          {result && (
            <YStack 
              marginTop={20} 
              padding={15} 
              borderRadius={10} 
              backgroundColor="#222"
              borderWidth={1}
              borderColor={result.score >= 80 ? '#00FF00' : '#FF4444'}
            >
              <XStack justifyContent="space-between" alignItems="center">
                <Text color="white" fontWeight="bold">Result:</Text>
                <XStack gap={8} alignItems="center">
                  <Text 
                    color={LEVEL_COLORS[result.level as Level] ?? '#FFD700'} 
                    fontSize={12}
                    textTransform="capitalize"
                  >
                    {result.level}
                  </Text>
                  <Text color="#FFD700" fontWeight="bold">{result.score}/100</Text>
                </XStack>
              </XStack>
              <Text color="#ccc" marginTop={10} fontSize={14}>
                {result.feedback}
              </Text>
            </YStack>
          )}

        </Sheet.Frame>
      </Sheet>
    </YStack>
  )
}