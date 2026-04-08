import React, { useRef, useState, useCallback, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { safeImpact } from '@/utils/haptics';
import { analyzeFaceLandmarks, generateSimulatedScores } from '@/utils/faceScan';
import FaceScanWebView, { FaceScanWebViewRef } from './FaceScanWebView';
import type { FaceScanAnalysisMode, FaceScanScores } from '@/stores/useFaceScanStore';
import type { FaceScanArea } from '@/data/techniques';

interface FaceScanCameraProps {
  onComplete: (result: {
    photoUri: string;
    scores: FaceScanScores;
    areas: FaceScanArea[];
    analysisMode: FaceScanAnalysisMode;
  }) => void;
  onSkip: () => void;
}

export default function FaceScanCamera({ onComplete, onSkip }: FaceScanCameraProps) {
  const cameraRef = useRef<CameraView>(null);
  const webViewRef = useRef<FaceScanWebViewRef>(null);
  const analysisTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [capturing, setCapturing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [webViewReady, setWebViewReady] = useState(false);
  const [analysisMode, setAnalysisMode] = useState<FaceScanAnalysisMode>('live');
  const [statusText, setStatusText] = useState('');
  const pendingPhotoUri = useRef<string | null>(null);
  const hasShownEstimateHintRef = useRef(false);
  const estimateHintTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const purgeCapturedPhoto = useCallback((uri: string | null | undefined) => {
    if (!uri) return;
    void FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {
      // Ignore cleanup errors for temporary camera files.
    });
  }, []);

  const clearAnalysisTimeout = useCallback(() => {
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current);
      analysisTimeoutRef.current = null;
    }
  }, []);

  const clearEstimateHintTimeout = useCallback(() => {
    if (estimateHintTimeoutRef.current) {
      clearTimeout(estimateHintTimeoutRef.current);
      estimateHintTimeoutRef.current = null;
    }
  }, []);

  const pushTransientStatus = useCallback((message: string) => {
    setStatusText(message);
    clearEstimateHintTimeout();
    estimateHintTimeoutRef.current = setTimeout(() => {
      setStatusText('');
      estimateHintTimeoutRef.current = null;
    }, 2600);
  }, [clearEstimateHintTimeout]);

  const failAnalysis = useCallback(
    (message: string) => {
      clearAnalysisTimeout();
      setProcessing(false);
      setCapturing(false);
      purgeCapturedPhoto(pendingPhotoUri.current);
      pendingPhotoUri.current = null;
      pushTransientStatus(message);
    },
    [clearAnalysisTimeout, purgeCapturedPhoto, pushTransientStatus]
  );

  useEffect(() => {
    return () => {
      clearAnalysisTimeout();
      clearEstimateHintTimeout();
    };
  }, [clearAnalysisTimeout, clearEstimateHintTimeout]);

  const handleWebViewReady = useCallback(() => {
    setWebViewReady(true);
    setAnalysisMode('live');
    hasShownEstimateHintRef.current = false;
    setStatusText('');
  }, []);

  useEffect(() => {
    if (webViewReady || analysisMode === 'estimate') return;

    const timeout = setTimeout(() => {
      setAnalysisMode('estimate');
      if (!hasShownEstimateHintRef.current) {
        hasShownEstimateHintRef.current = true;
        pushTransientStatus('Estimate mode is ready while live analysis warms up.');
      }
    }, 7000);

    return () => clearTimeout(timeout);
  }, [analysisMode, pushTransientStatus, webViewReady]);

  const handleLandmarks = useCallback((
    landmarks: [number, number, number][],
    _width: number,
    _height: number
  ) => {
    clearAnalysisTimeout();
    const { scores, areas } = analyzeFaceLandmarks(landmarks);
    setProcessing(false);
    setCapturing(false);
    hasShownEstimateHintRef.current = false;
    setStatusText('');

    const finalPhotoUri = pendingPhotoUri.current;

    onComplete({
      photoUri: finalPhotoUri ?? 'processed',
      scores,
      areas,
      analysisMode: 'live',
    });
    purgeCapturedPhoto(finalPhotoUri);
    pendingPhotoUri.current = null;
  }, [clearAnalysisTimeout, onComplete, purgeCapturedPhoto]);

  const completeWithSimulated = useCallback((photoUri: string) => {
    const simulated = generateSimulatedScores();
    clearAnalysisTimeout();
    setAnalysisMode('estimate');
    setProcessing(false);
    setCapturing(false);
    hasShownEstimateHintRef.current = false;
    setStatusText('');
    pendingPhotoUri.current = null;

    onComplete({
      photoUri,
      scores: simulated.scores,
      areas: simulated.areas,
      analysisMode: 'estimate',
    });
    purgeCapturedPhoto(photoUri);
  }, [clearAnalysisTimeout, onComplete, purgeCapturedPhoto]);

  const handleNoFace = useCallback(() => {
    const pendingUri = pendingPhotoUri.current;

    if (processing && pendingUri) {
      completeWithSimulated(pendingUri);
      return;
    }

    pendingPhotoUri.current = null;
    purgeCapturedPhoto(pendingUri);
    failAnalysis('No face detected. Try again with better lighting.');
  }, [completeWithSimulated, failAnalysis, processing, purgeCapturedPhoto]);

  const handleWebViewError = useCallback(
    (_error: string) => {
      const pendingUri = pendingPhotoUri.current;

      if (processing && pendingUri) {
        completeWithSimulated(pendingUri);
        return;
      }

      setAnalysisMode('estimate');
      if (!hasShownEstimateHintRef.current) {
        hasShownEstimateHintRef.current = true;
        failAnalysis('Live model unavailable. Estimate mode is enabled.');
        return;
      }
      failAnalysis('Capture failed. Please retry.');
    },
    [completeWithSimulated, failAnalysis, processing]
  );

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || capturing || processing) return;

    const shouldUseLiveAnalysis = analysisMode === 'live' && webViewReady;

    if (analysisMode === 'live' && !webViewReady) {
      setAnalysisMode('estimate');
      if (!hasShownEstimateHintRef.current) {
        hasShownEstimateHintRef.current = true;
        pushTransientStatus('Live model still loading. Switching to estimate mode.');
      }
    }

    setCapturing(true);
    setStatusText('Capturing...');
    safeImpact();

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: shouldUseLiveAnalysis,
      });

      if (!photo?.uri) {
        throw new Error('No photo captured');
      }

      pendingPhotoUri.current = photo.uri;

      if (!shouldUseLiveAnalysis) {
        setProcessing(true);
        setStatusText('Generating educational estimate...');

        setTimeout(() => {
          completeWithSimulated(photo.uri);
        }, 450);
        return;
      }

      if (!photo.base64) {
        failAnalysis('Could not read image data. Please retry.');
        return;
      }

      const webView = webViewRef.current;
      if (!webView?.isReady()) {
        failAnalysis('Face model still loading. Please wait a moment and retry.');
        return;
      }

      setProcessing(true);
      setStatusText('Analyzing face...');
      webView.processImage(`data:image/jpeg;base64,${photo.base64}`);

      clearAnalysisTimeout();
      analysisTimeoutRef.current = setTimeout(() => {
        handleWebViewError('Timeout');
      }, 15000);
    } catch {
      failAnalysis('Capture failed. Please retry.');
    }
  }, [analysisMode, capturing, clearAnalysisTimeout, completeWithSimulated, failAnalysis, handleWebViewError, processing, pushTransientStatus, webViewReady]);

  // Permission not yet determined
  if (!permission) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={Colors.accent} />
      </View>
    );
  }

  // Permission denied
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionCard}>
          <Ionicons name="camera-outline" size={48} color={Colors.accent} />
          <Text style={styles.permissionTitle}>Face Scan</Text>
          <Text style={styles.permissionDesc}>
            We analyze your facial structure to create a personalized protocol.
            Your photo stays on your device — never uploaded.
          </Text>
          <Pressable style={styles.grantBtn} onPress={requestPermission}>
            <Text style={styles.grantBtnText}>Enable Camera</Text>
          </Pressable>
          <Pressable style={styles.permissionSkipBtn} onPress={onSkip}>
            <Text style={styles.permissionSkipBtnText}>Skip for now</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Hidden WebView for MediaPipe processing */}
      <FaceScanWebView
        ref={webViewRef}
        onReady={handleWebViewReady}
        onLandmarks={handleLandmarks}
        onNoFace={handleNoFace}
        onError={handleWebViewError}
      />

      <Text style={styles.instruction}>
        {processing
          ? analysisMode === 'estimate'
            ? 'Generating quick estimate...'
            : 'Analyzing your face...'
          : analysisMode === 'estimate'
            ? 'Estimate mode'
            : webViewReady
            ? 'Center your face in the frame'
            : 'Loading face model...'}
      </Text>

      <View style={styles.cameraWrapper}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="front"
          mode="picture"
        />
        {/* Oval overlay guide */}
        <View style={styles.overlayContainer} pointerEvents="none">
          <View style={[
            styles.ovalGuide,
            processing && styles.ovalGuideProcessing,
          ]} />
          {processing && (
            <ActivityIndicator
              color={Colors.accent}
              size="large"
              style={styles.processingSpinner}
            />
          )}
        </View>
      </View>

      {statusText ? (
        <Text style={styles.statusText}>{statusText}</Text>
      ) : (
        <Text style={styles.hint}>
          {analysisMode === 'estimate'
            ? 'Estimate mode active. Results are educational and can be refined with a future live scan.'
            : webViewReady
            ? 'Good lighting, neutral expression, look straight ahead'
            : 'Loading face model...'}
        </Text>
      )}

      {analysisMode === 'estimate' && (
        <Text style={styles.fallbackNotice}>Estimate mode active</Text>
      )}

      <View style={styles.controls}>
        <Pressable style={styles.skipBtn} onPress={onSkip}>
          <Text style={styles.skipBtnText}>Skip</Text>
        </Pressable>

        <Pressable
          style={[
            styles.captureBtn,
            (capturing || processing) && styles.captureBtnActive,
            analysisMode === 'live' && !webViewReady && styles.captureBtnDisabled,
          ]}
          onPress={handleCapture}
          disabled={capturing || processing || (analysisMode === 'live' && !webViewReady)}
        >
          {capturing || processing ? (
            <ActivityIndicator color={Colors.bg} size="small" />
          ) : (
            <Ionicons name="scan-outline" size={28} color={Colors.bg} />
          )}
        </Pressable>

        <View style={{ width: 60 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  instruction: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.semibold,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  cameraWrapper: {
    aspectRatio: 3 / 4,
    width: '100%',
    maxHeight: 400,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  camera: {
    flex: 1,
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ovalGuide: {
    width: '65%',
    height: '75%',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'rgba(0, 229, 160, 0.5)',
    borderStyle: 'dashed',
  },
  ovalGuideProcessing: {
    borderColor: Colors.accent,
    borderStyle: 'solid',
  },
  processingSpinner: {
    position: 'absolute',
  },
  hint: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  statusText: {
    color: Colors.amber,
    fontSize: Font.size.sm,
    textAlign: 'center',
    marginTop: Spacing.md,
    fontWeight: Font.weight.medium,
  },
  fallbackNotice: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    textAlign: 'center',
    marginTop: 6,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  captureBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  captureBtnActive: {
    opacity: 0.7,
  },
  captureBtnDisabled: {
    opacity: 0.5,
  },
  skipBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    width: 60,
  },
  skipBtnText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    fontWeight: Font.weight.medium,
  },
  permissionCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  permissionTitle: {
    color: Colors.text,
    fontSize: Font.size.xl,
    fontWeight: Font.weight.bold,
  },
  permissionDesc: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  grantBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
  },
  grantBtnText: {
    color: Colors.bg,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
  },
  permissionSkipBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  permissionSkipBtnText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    fontWeight: Font.weight.medium,
  },
});
