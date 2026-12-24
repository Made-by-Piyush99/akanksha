import '../storage/local_cache_service.dart';

/// Centralized backend URL configuration.
/// Pass your live Render HTTPS URL at build time via:
/// `flutter build apk --release --dart-define=API_BASE_URL=https://your-service.onrender.com`
/// Or update it at runtime in the app's Alerts & Settings tab.
class AppConfig {
  static const String defaultBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://birthday-surprise-l8rb.onrender.com',
  );

  static String getBaseUrl(LocalCacheService cache) {
    final override = cache.getCustomBaseUrl();
    final raw = (override != null && override.trim().isNotEmpty)
        ? override.trim()
        : defaultBaseUrl;
    return raw.replaceAll(RegExp(r'/+$'), '');
  }

  static String resolveMediaUrl(LocalCacheService cache, String? pathOrUrl) {
    if (pathOrUrl == null || pathOrUrl.isEmpty) return '';
    if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
      return pathOrUrl;
    }
    final normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : '/$pathOrUrl';
    return '${getBaseUrl(cache)}$normalizedPath';
  }
}
