import { View, Platform } from 'react-native'
import { WebView } from 'react-native-webview'
import { MediaType } from '../lessons'

interface Props {
  url?: string
  type: MediaType
}

const getEmbedUrl = (rawUrl: string) =>
  rawUrl
    .replace('shorts/', 'embed/')
    .replace('watch?v=', 'embed/')
    .split('&')[0]

export default function UniversalPlayer({ url, type }: Props) {
  if (!url) return null

  const finalUrl = getEmbedUrl(url)

  if (Platform.OS === 'web') {
    if (type === 'youtube' || type === 'video') {
      return (
        <View style={{ width: '100%', height: 200, borderRadius: 10, overflow: 'hidden', marginBottom: 16, backgroundColor: '#000' }}>
          <iframe
            src={finalUrl}
            width="100%"
            height="100%"
            frameBorder="0"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        </View>
      )
    }
    if (type === 'image') {
      return (
        <img
          src={url}
          style={{ width: '100%', height: 180, borderRadius: 10, objectFit: 'cover', marginBottom: 16 }}
        />
      )
    }
  }

  return (
    <View style={{ width: '100%', height: 200, borderRadius: 10, overflow: 'hidden', marginBottom: 16 }}>
      <WebView
        source={
          type === 'youtube' || type === 'video'
            ? { uri: finalUrl }
            : { html: `<img src="${url}" style="width:100%;height:100%;object-fit:cover" />` }
        }
        allowsFullscreenVideo
        style={{ flex: 1 }}
      />
    </View>
  )
}