import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  I18nManager,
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
  const [webAppUrl, setWebAppUrl] = useState(PRODUCTION_WEB_APP_URL);
  const [pendingWebAppUrl, setPendingWebAppUrl] = useState(PRODUCTION_WEB_APP_URL);

  React.useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }

      return false;
    });

    return () => subscription.remove();
  }, [canGoBack]);

  const handleNavigationChange = (navState: WebViewNavigation) => {
    setCanGoBack(navState.canGoBack);
  };

  if (hasError) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0b0906" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>تعذر فتح تطبيق سوق الذهب</Text>
          <Text style={styles.errorText}>
            تأكد أن رابط الويب العام يعمل. للنسخة المحلية: للمحاكي استخدم 10.0.2.2، وللهاتف الحقيقي استخدم IP الكمبيوتر.
          </Text>
          <TextInput
            style={styles.urlInput}
            value={pendingWebAppUrl}
            onChangeText={setPendingWebAppUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            textAlign="left"
            placeholder="http://192.168.100.104:3002"
            placeholderTextColor="#6f6043"
          />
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
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setWebAppUrl(pendingWebAppUrl.trim() || EMULATOR_WEB_APP_URL);
              setHasError(false);
              webViewRef.current?.reload();
            }}
          >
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
        onNavigationStateChange={handleNavigationChange}
        onError={() => setHasError(true)}
        onHttpError={(event) => {
          if (event.nativeEvent.statusCode >= 500) {
            setHasError(true);
          }
        }}
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#c39445" />
            <Text style={styles.loadingText}>جاري تحميل سوق الذهب...</Text>
          </View>
        )}
        startInLoadingState
      />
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
    gap: 16,
    backgroundColor: '#0b0906',
  },
  loadingText: {
    color: '#ead7a0',
    fontSize: 16,
    fontWeight: '800',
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
  secondaryText: {
    color: '#ead7a0',
    fontSize: 14,
    fontWeight: '800',
  },
});
