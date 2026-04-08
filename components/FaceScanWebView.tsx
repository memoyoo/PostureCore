import React, { useRef, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';
import { createProcessCommand, parseWebViewMessage, FaceMeshMessage } from '@/utils/faceScanBridge';

export interface FaceScanWebViewRef {
  processImage: (base64Data: string) => void;
  isReady: () => boolean;
}

interface FaceScanWebViewProps {
  onLandmarks: (landmarks: [number, number, number][], width: number, height: number) => void;
  onNoFace: () => void;
  onError: (error: string) => void;
  onReady: () => void;
}

const FaceScanWebView = forwardRef<FaceScanWebViewRef, FaceScanWebViewProps>(
  ({ onLandmarks, onNoFace, onError, onReady }, ref) => {
    const webViewRef = useRef<WebView>(null);
    const [ready, setReady] = useState(false);
    const [htmlContent, setHtmlContent] = useState<string | null>(null);
    const isMountedRef = useRef(true);

    // Load the HTML asset
    React.useEffect(() => {
      isMountedRef.current = true;

      (async () => {
        try {
          if (Platform.OS === 'web') {
            // On web, we can't use Asset loading the same way
            onError('WebView face scanning not supported on web. Using simulated scores.');
            return;
          }
          const asset = Asset.fromModule(require('@/assets/mediapipe/facemesh.html'));
          await asset.downloadAsync();
          if (asset.localUri) {
            const content = await FileSystem.readAsStringAsync(asset.localUri);
            if (isMountedRef.current) {
              setHtmlContent(content);
            }
          }
        } catch (err) {
          onError('Failed to load face mesh model');
        }
      })();

      return () => {
        isMountedRef.current = false;
      };
    }, [onError]);

    useImperativeHandle(ref, () => ({
      processImage: (base64Data: string) => {
        if (webViewRef.current && ready) {
          const js = createProcessCommand(base64Data);
          webViewRef.current.injectJavaScript(js);
        }
      },
      isReady: () => ready,
    }));

    const handleMessage = useCallback((event: { nativeEvent: { data: string } }) => {
      const msg = parseWebViewMessage(event.nativeEvent.data);
      if (!msg) return;

      switch (msg.type) {
        case 'ready':
          setReady(true);
          onReady();
          break;
        case 'landmarks':
          onLandmarks(msg.landmarks, msg.imageWidth, msg.imageHeight);
          break;
        case 'no_face':
          onNoFace();
          break;
        case 'error':
          onError(msg.error);
          break;
      }
    }, [onLandmarks, onNoFace, onError, onReady]);

    if (!htmlContent) return null;

    return (
      <WebView
        ref={webViewRef}
        style={styles.hidden}
        source={{ html: htmlContent }}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        allowFileAccess
        originWhitelist={['*']}
        mediaPlaybackRequiresUserAction={false}
      />
    );
  }
);

FaceScanWebView.displayName = 'FaceScanWebView';
export default FaceScanWebView;

const styles = StyleSheet.create({
  hidden: {
    width: 0,
    height: 0,
    position: 'absolute',
    opacity: 0,
  },
});
