import React, {useState, useRef} from 'react';
import {
    StyleSheet,
    View,
    ActivityIndicator,
    StatusBar,
    BackHandler,
    Platform,
    Text,
    TouchableOpacity,
    Dimensions,
    UIManager,
} from 'react-native';
import {WebView} from 'react-native-webview';
import * as Network from 'expo-network';
import {useEffect} from 'react';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as NavigationBar from 'expo-navigation-bar';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {SafeAreaView} from 'react-native-safe-area-context';

const WEBSITE_URL = 'http://192.168.1.104:3000/dashboard';

export default function App() {
    const webViewRef = useRef(null);
    const [canGoBack, setCanGoBack] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isConnected, setIsConnected] = useState(true);
    const [loadError, setLoadError] = useState(false);

    // Initialize screen orientation and hide bottom bar for fullscreen
    useEffect(() => {
        const initializeScreen = async () => {
            try {
                if (Platform.OS === 'ios') {
                    // Allow all orientations on iOS
                    await ScreenOrientation.unlockAsync();
                } else if (Platform.OS === 'android') {
                    // For Android, allow portrait and landscape
                    await ScreenOrientation.unlockAsync();

                    // Hide navigation bar on Android
                    try {
                        await NavigationBar.setVisibilityAsync('hidden');
                        await NavigationBar.setBehaviorAsync('inset-swipe');
                    } catch (error) {
                        console.log('Navigation bar hide error:', error);
                    }
                }
            } catch (error) {
                console.log('Screen orientation error:', error);
            }
        };

        initializeScreen();

        // Cleanup - restore navigation bar on app close (Android)
        return () => {
            if (Platform.OS === 'android') {
                try {
                    NavigationBar.setVisibilityAsync('visible').catch(() => {
                    });
                } catch (error) {
                    console.log('Navigation bar restore error:', error);
                }
            }
        };
    }, []);

    // Check network connectivity
    useEffect(() => {
        const checkConnection = async () => {
            try {
                const networkState = await Network.getNetworkStateAsync();
                setIsConnected(networkState.isConnected);
            } catch (error) {
                console.log('Network check error:', error);
            }
        };

        checkConnection();
        const interval = setInterval(checkConnection, 5000);
        return () => clearInterval(interval);
    }, []);

    // Handle Android back button
    useEffect(() => {
        if (Platform.OS === 'android') {
            const backHandler = BackHandler.addEventListener(
                'hardwareBackPress',
                () => {
                    if (canGoBack && webViewRef.current) {
                        webViewRef.current.goBack();
                        return true;
                    }
                    return false;
                }
            );

            return () => backHandler.remove();
        }
    }, [canGoBack]);

    const handleNavigationStateChange = (navState) => {
        setCanGoBack(navState.canGoBack);
    };

    const handleLoadStart = () => {
        setIsLoading(true);
        setLoadError(false);
    };

    const handleLoadEnd = () => {
        setIsLoading(false);
    };

    const handleError = (syntheticEvent) => {
        const {nativeEvent} = syntheticEvent;
        console.log('WebView error:', nativeEvent);
        setLoadError(true);
        setIsLoading(false);
    };

    const handleRetry = () => {
        setLoadError(false);
        setIsLoading(true);
        if (webViewRef.current) {
            webViewRef.current.reload();
        }
    };


    // Enhanced injected JavaScript for mobile optimization and style adaptation
    const injectedJavaScript = `
    (function() {
      // Viewport meta tag fix for fullscreen and proper scaling
      var meta = document.querySelector('meta[name="viewport"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'viewport';
        document.head.appendChild(meta);
      }
      meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
      
      // Add CSS for fullscreen and safe area support
      var styleElement = document.createElement('style');
      styleElement.innerHTML = \`
        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          overflow: scroll;
        }
        
        * {
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          user-select: none;
        }
        
        input, textarea, select, button {
          -webkit-user-select: text;
          user-select: text;
        }
        
        /* Support for notch/safe area - only top and sides, not bottom */
        body {
          padding-top: max(0px, env(safe-area-inset-top));
          padding-right: max(0px, env(safe-area-inset-right));
          padding-bottom: 0px !important;
          padding-left: max(0px, env(safe-area-inset-left));
        }
        
        /* Disable horizontal scroll */
        html {
          overflow: scroll;
        }
        
        body {
          overflow: auto;
          -webkit-overflow-scrolling: touch;
        }
        
        /* Improve touch responsiveness */
        * {
          -webkit-tap-highlight-color: transparent;
        }
        
        /* Force background color for consistency */
        body {
          background-color: #171717 !important;
          color: #e2e8f0 !important;
        }
      \`;
      document.head.appendChild(styleElement);
      
      // Remove system UI elements that interfere with fullscreen
      var appleStatusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
      if (!appleStatusBar) {
        appleStatusBar = document.createElement('meta');
        appleStatusBar.name = 'apple-mobile-web-app-status-bar-style';
        appleStatusBar.content = 'black-translucent';
        document.head.appendChild(appleStatusBar);
      }
      
      // Handle fullscreen mode
      document.addEventListener('fullscreenchange', function() {
        if (document.fullscreenElement) {
          document.body.style.width = '100vw';
          document.body.style.height = '100vh';
        }
      });
      
      // Send message when page is fully loaded
      window.ReactNativeWebView.postMessage(JSON.stringify({type: 'loaded'}));
    })();
    true;
  `;

    // Error/Offline Screen
    if (!isConnected || loadError) {
        return (
            <SafeAreaProvider>
                <SafeAreaView style={styles.container}>
                    <StatusBar barStyle="light-content" backgroundColor="#171717"/>
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorIcon}>📡</Text>
                        <Text style={styles.errorTitle}>
                            {!isConnected ? 'No Internet Connection' : 'Failed to Load'}
                        </Text>
                        <Text style={styles.errorMessage}>
                            {!isConnected
                                ? 'Please check your internet connection and try again.'
                                : 'Something went wrong while loading NusratEdu.'}
                        </Text>
                        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
                            <Text style={styles.retryButtonText}>Retry</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </SafeAreaProvider>
        );
    }

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.container} edges={['top']} pointerEvents="box-none">
                <StatusBar barStyle="light-content" backgroundColor="#212121" translucent={true} hidden={false}/>

                <WebView
                    ref={webViewRef}
                    source={{uri: WEBSITE_URL}}
                    style={styles.webview}
                    onNavigationStateChange={handleNavigationStateChange}
                    onLoadStart={handleLoadStart}
                    onLoadEnd={handleLoadEnd}
                    onError={handleError}
                    onHttpError={(syntheticEvent) => {
                        const {nativeEvent} = syntheticEvent;
                        console.log('HTTP error:', nativeEvent.statusCode);
                    }}
                    injectedJavaScript={injectedJavaScript}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    startInLoadingState={true}
                    scalesPageToFit={false}
                    allowsBackForwardNavigationGestures={true}
                    allowsInlineMediaPlayback={true}
                    mediaPlaybackRequiresUserAction={false}
                    pullToRefreshEnabled={true}
                    cacheEnabled={true}
                    cacheMode="LOAD_DEFAULT"
                    mixedContentMode="compatibility"
                    allowsFullscreenVideo={true}
                    decelerationRate="normal"
                    scrollEnabled={true}
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    showsHorizontalScrollIndicator={false}
                    userAgent={Platform.select({
                        ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
                        android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
                    })}
                    onMessage={(event) => {
                        try {
                            const data = JSON.parse(event.nativeEvent.data);
                            if (data.type === 'loaded') {
                                console.log('Page fully loaded');
                            }
                        } catch (e) {
                            console.log('Message from WebView:', event.nativeEvent.data);
                        }
                    }}
                    renderLoading={() => (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#6366f1"/>
                            <Text style={styles.loadingText}>Loading NusratEdu...</Text>
                        </View>
                    )}
                />

                {/* Loading Overlay */}
                {isLoading && (
                    <View style={styles.loadingOverlay}>
                        <View style={styles.loadingBox}>
                            <ActivityIndicator size="large" color="#6366f1"/>
                            <Text style={styles.loadingText}>Loading...</Text>
                        </View>
                    </View>
                )}
            </SafeAreaView>
        </SafeAreaProvider>
    );

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#171717',
        margin: 0,
        padding: 0,
        // paddingBottom: 35
    },
    webview: {
        flex: 1,
        backgroundColor: '#171717',
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#171717',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(26, 26, 46, 0.9)',
    },
    loadingBox: {
        backgroundColor: '#16213e',
        padding: 30,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    loadingText: {
        color: '#e2e8f0',
        marginTop: 12,
        fontSize: 16,
        fontWeight: '500',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#171717',
    },
    errorIcon: {
        fontSize: 64,
        marginBottom: 20,
    },
    errorTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#e2e8f0',
        marginBottom: 12,
        textAlign: 'center',
    },
    errorMessage: {
        fontSize: 16,
        color: '#94a3b8',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 24,
    },
    retryButton: {
        backgroundColor: '#6366f1',
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 12,
        shadowColor: '#6366f1',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    retryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
});