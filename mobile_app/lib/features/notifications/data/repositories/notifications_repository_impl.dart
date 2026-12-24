import 'dart:convert';
import '../../../../core/notifications/notification_service.dart';
import '../../../../core/storage/local_cache_service.dart';
import '../../domain/entities/app_notification.dart';
import '../../domain/repositories/notifications_repository.dart';
import '../datasources/notifications_remote_datasource.dart';
import '../models/app_notification_model.dart';

class NotificationsRepositoryImpl implements NotificationsRepository {
  final NotificationsRemoteDataSource _remote;
  final LocalCacheService _cache;
  final NotificationService _notificationService;

  NotificationsRepositoryImpl(
    this._remote,
    this._cache,
    this._notificationService,
  );

  @override
  Future<List<AppNotification>> fetchNotifications({bool notifyNew = false}) async {
    try {
      final rawList = await _remote.fetchNotificationsJson();
      final models = rawList.map(AppNotificationModel.fromJson).toList();
      await _cache.saveNotificationsJson(
        jsonEncode(models.map((n) => n.toJson()).toList()),
      );

      final lastSeen = _cache.getLastSeenNotificationId();
      var maxId = lastSeen;

      for (final item in models.reversed) {
        if (item.id > maxId) {
          maxId = item.id;
          if (notifyNew && lastSeen > 0) {
            await _notificationService.showLocalNotification(
              id: item.id,
              title: item.title,
              body: item.body,
            );
          }
        }
      }
      if (maxId > lastSeen) {
        await _cache.setLastSeenNotificationId(maxId);
      }

      return models;
    } catch (_) {
      final cachedRaw = _cache.getNotificationsJson();
      if (cachedRaw != null) {
        final decoded = jsonDecode(cachedRaw) as List<dynamic>;
        return decoded
            .whereType<Map<String, dynamic>>()
            .map(AppNotificationModel.fromJson)
            .toList();
      }
      rethrow;
    }
  }
}
