import 'package:dio/dio.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:workmanager/workmanager.dart';
import '../config/app_config.dart';
import '../storage/local_cache_service.dart';

const String notificationSyncTask = 'com.birthdaysurprise.notification_sync';
const String _channelId = 'birthday_alerts_channel';
const String _channelName = 'Birthday Surprise Alerts';

@pragma('vm:entry-point')
void callbackDispatcher() {
  Workmanager().executeTask((task, inputData) async {
    WidgetsFlutterBinding.ensureInitialized();
    if (task != notificationSyncTask) return Future.value(true);
    try {
      final cache = await LocalCacheService.init();
      final baseUrl = AppConfig.getBaseUrl(cache);
      final lastSeen = cache.getLastSeenNotificationId();

      final dio = Dio(
        BaseOptions(
          baseUrl: baseUrl,
          connectTimeout: const Duration(seconds: 15),
          receiveTimeout: const Duration(seconds: 15),
        ),
      );

      final res = await dio.get(
        '/api/public/notifications',
        queryParameters: {'sinceId': lastSeen},
      );
      final body = res.data;
      if (body is Map<String, dynamic> && body['success'] == true) {
        final items = (body['data'] as List<dynamic>?) ?? const [];
        if (items.isNotEmpty) {
          final service = NotificationService();
          await service.initializeLocalOnly();
          var maxId = lastSeen;
          for (final item in items.reversed) {
            if (item is Map<String, dynamic>) {
              final id = (item['id'] as num?)?.toInt() ?? 0;
              final title = (item['title'] as String?) ?? 'Birthday Surprise';
              final msg = (item['body'] as String?) ?? '';
              if (id > maxId) {
                maxId = id;
                await service.showLocalNotification(
                  id: id,
                  title: title,
                  body: msg,
                );
              }
            }
          }
          await cache.setLastSeenNotificationId(maxId);
        }
      }
      return true;
    } catch (_) {
      return true;
    }
  });
}

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FlutterLocalNotificationsPlugin _plugin =
      FlutterLocalNotificationsPlugin();
  bool _initialized = false;

  Future<void> initializeLocalOnly() async {
    if (_initialized) return;
    const androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
    const initSettings = InitializationSettings(android: androidInit);
    await _plugin.initialize(initSettings);

    final androidPlugin = _plugin
        .resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>();
    await androidPlugin?.createNotificationChannel(
      const AndroidNotificationChannel(
        _channelId,
        _channelName,
        description: 'Notifications sent from the Birthday Surprise Admin panel',
        importance: Importance.max,
      ),
    );
    _initialized = true;
  }

  Future<void> requestPermissions() async {
    await initializeLocalOnly();
    final androidPlugin = _plugin
        .resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>();
    await androidPlugin?.requestNotificationsPermission();
  }

  Future<void> registerBackgroundSync() async {
    await Workmanager().initialize(callbackDispatcher, isInDebugMode: false);
    await Workmanager().registerPeriodicTask(
      'birthday_alerts_periodic_01',
      notificationSyncTask,
      frequency: const Duration(minutes: 15),
      constraints: Constraints(
        networkType: NetworkType.connected,
        requiresBatteryNotLow: true,
      ),
    );
  }

  Future<void> showLocalNotification({
    required int id,
    required String title,
    required String body,
  }) async {
    await initializeLocalOnly();
    await _plugin.show(
      id,
      title,
      body,
      const NotificationDetails(
        android: AndroidNotificationDetails(
          _channelId,
          _channelName,
          importance: Importance.max,
          priority: Priority.high,
        ),
      ),
    );
  }
}
