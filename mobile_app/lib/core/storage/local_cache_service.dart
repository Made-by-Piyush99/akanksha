import 'package:hive_flutter/hive_flutter.dart';

class LocalCacheService {
  static const String _birthdayBox = 'birthday_cache';
  static const String _notesBox = 'notes_cache';
  static const String _notificationsBox = 'notifications_cache';
  static const String _settingsBox = 'app_settings';

  static Future<LocalCacheService> init() async {
    await Hive.initFlutter();
    await Future.wait([
      Hive.openBox<String>(_birthdayBox),
      Hive.openBox<String>(_notesBox),
      Hive.openBox<String>(_notificationsBox),
      Hive.openBox<dynamic>(_settingsBox),
    ]);
    return LocalCacheService();
  }

  Box<String> get _birthday => Hive.box<String>(_birthdayBox);
  Box<String> get _notes => Hive.box<String>(_notesBox);
  Box<String> get _notifications => Hive.box<String>(_notificationsBox);
  Box<dynamic> get _settings => Hive.box<dynamic>(_settingsBox);

  Future<void> saveBirthdayJson(String rawJson) =>
      _birthday.put('payload', rawJson);
  String? getBirthdayJson() => _birthday.get('payload');

  Future<void> saveNotesJson(String rawJson) => _notes.put('list', rawJson);
  String? getNotesJson() => _notes.get('list');

  Future<void> saveNotificationsJson(String rawJson) =>
      _notifications.put('list', rawJson);
  String? getNotificationsJson() => _notifications.get('list');

  int getLastSeenNotificationId() =>
      (_settings.get('last_seen_notification_id') as int?) ?? 0;

  Future<void> setLastSeenNotificationId(int id) =>
      _settings.put('last_seen_notification_id', id);

  String? getCustomBaseUrl() => _settings.get('custom_base_url') as String?;
  Future<void> setCustomBaseUrl(String? url) async {
    if (url == null || url.trim().isEmpty) {
      await _settings.delete('custom_base_url');
    } else {
      await _settings.put('custom_base_url', url.trim());
    }
  }
}
