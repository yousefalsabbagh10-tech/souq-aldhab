import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  I18nManager,
  Linking,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import type { WebViewNavigation } from 'react-native-webview';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const EMULATOR_WEB_APP_URL = 'http://10.0.2.2:3002';
const LOCAL_NETWORK_WEB_APP_URL = 'http://192.168.100.104:3002';
const PRODUCTION_WEB_APP_URL = 'https://souq-aldhab-web.onrender.com';

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [webAppUrl, setWebAppUrl] = useState(PRODUCTION_WEB_APP_URL);
  const [pendingWebAppUrl, setPendingWebAppUrl] = useState(PRODUCTION_WEB_APP_URL);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }

      return false;
    });

    return () => subscription.remove();
  }, [canGoBack]);

  useEffect(() => {
    if (!isLoading) {
      return;
    }

    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 25000);

    return () => clearTimeout(timeout);
  }, [isLoading, webAppUrl]);

  const handleNavigationChange = (navState: WebViewNavigation) => {
    setCanGoBack(navState.canGoBack);
  };

  const retry = (url = pendingWebAppUrl) => {
    setWebAppUrl(url.trim() || PRODUCTION_WEB_APP_URL);
    setPendingWebAppUrl(url.trim() || PRODUCTION_WEB_APP_URL);
    setHasError(false);
    setIsLoading(true);
  };

  if (hasError) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0b0906" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>تعذر فتح تطبيق سوق الذهب</Text>
          <Text style={styles.errorText}>
            تأكد أن رابط الويب العام يعمل، ثم أعد المحاولة. إذا كنت تستخدم نسخة محلية، أدخل رابط الجهاز على نفس الشبكة.
          </Text>
          <TextInput
            style={styles.urlInput}
            value={pendingWebAppUrl}
            onChangeText={setPendingWebAppUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            textAlign="left"
            placeholder="https://souq-aldhab-web.onrender.com"
            placeholderTextColor="#6f6043"
          />
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setPendingWebAppUrl(PRODUCTION_WEB_APP_URL)}
          >
            <Text style={styles.secondaryText}>استخدام رابط Render</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setPendingWebAppUrl(EMULATOR_WEB_APP_URL)}
          >
            <Text style={styles.secondaryText}>استخدام رابط المحاكي</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setPendingWebAppUrl(LOCAL_NETWORK_WEB_APP_URL)}
          >
            <Text style={styles.secondaryText}>استخدام رابط الشبكة المحلية</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.retryButton} onPress={() => retry()}>
            <Text style={styles.retryText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0906" />
      <ExpoStatusBar style="light" backgroundColor="#0b0906" />
      <WebView
        key={webAppUrl}
        ref={webViewRef}
        source={{ uri: webAppUrl }}
        style={styles.webView}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        allowFileAccess
        allowUniversalAccessFromFileURLs
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        pullToRefreshEnabled
        cacheEnabled={false}
        setSupportMultipleWindows={false}
        onLoadStart={() => {
          setHasError(false);
          setIsLoading(true);
        }}
        onLoadEnd={() => setIsLoading(false)}
        onLoadProgress={(event) => {
          if (event.nativeEvent.progress >= 0.98) {
            setIsLoading(false);
          }
        }}
        onNavigationStateChange={handleNavigationChange}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
        onHttpError={(event) => {
          if (event.nativeEvent.statusCode >= 500) {
            setIsLoading(false);
            setHasError(true);
          }
        }}
      />
      {isLoading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#c39445" />
          <Text style={styles.loadingText}>جاري تحميل سوق الذهب...</Text>
          <Text style={styles.loadingHint}>أول تشغيل على Render قد يأخذ قليلاً بسبب الخطة المجانية.</Text>
          <TouchableOpacity style={styles.openButton} onPress={() => Linking.openURL(webAppUrl)}>
            <Text style={styles.openButtonText}>فتح الرابط في المتصفح</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => retry(PRODUCTION_WEB_APP_URL)}>
            <Text style={styles.secondaryText}>إعادة التحميل</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0b0906',
  },
  webView: {
    flex: 1,
    backgroundColor: '#0b0906',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 24,
    backgroundColor: '#0b0906',
  },
  loadingText: {
    color: '#ead7a0',
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
  },
  loadingHint: {
    color: '#a99875',
    fontSize: 13,
    lineHeight: 22,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 18,
    backgroundColor: '#0b0906',
  },
  errorTitle: {
    color: '#f7f0df',
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  errorText: {
    color: '#b9aa8b',
    fontSize: 15,
    lineHeight: 26,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: '#c39445',
  },
  openButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: '#ead7a0',
  },
  secondaryButton: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#4f3d1f',
  },
  urlInput: {
    width: '100%',
    maxWidth: 420,
    minHeight: 54,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#4f3d1f',
    backgroundColor: '#171108',
    color: '#f7f0df',
    fontSize: 15,
    writingDirection: 'ltr',
  },
  retryText: {
    color: '#160f08',
    fontSize: 15,
    fontWeight: '900',
  },
  openButtonText: {
    color: '#160f08',
    fontSize: 14,
    fontWeight: '900',
  },
  secondaryText: {
    color: '#ead7a0',
    fontSize: 14,
    fontWeight: '800',
  },
});
