import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../network/api_client.dart';
import '../notifications/notification_service.dart';
import '../storage/local_cache_service.dart';
import '../../features/birthday/data/datasources/birthday_remote_datasource.dart';
import '../../features/birthday/data/repositories/birthday_repository_impl.dart';
import '../../features/birthday/domain/repositories/birthday_repository.dart';
import '../../features/notes/data/datasources/notes_remote_datasource.dart';
import '../../features/notes/data/repositories/notes_repository_impl.dart';
import '../../features/notes/domain/repositories/notes_repository.dart';
import '../../features/notifications/data/datasources/notifications_remote_datasource.dart';
import '../../features/notifications/data/repositories/notifications_repository_impl.dart';
import '../../features/notifications/domain/repositories/notifications_repository.dart';

final localCacheProvider = Provider<LocalCacheService>((ref) {
  throw UnimplementedError('localCacheProvider must be overridden in main()');
});

final apiClientProvider = Provider<ApiClient>((ref) {
  return ApiClient(ref.watch(localCacheProvider));
});

final notificationServiceProvider = Provider<NotificationService>((ref) {
  return NotificationService();
});

final birthdayRepositoryProvider = Provider<BirthdayRepository>((ref) {
  return BirthdayRepositoryImpl(
    BirthdayRemoteDataSource(ref.watch(apiClientProvider)),
    ref.watch(localCacheProvider),
  );
});

final notesRepositoryProvider = Provider<NotesRepository>((ref) {
  return NotesRepositoryImpl(
    NotesRemoteDataSource(ref.watch(apiClientProvider)),
    ref.watch(localCacheProvider),
  );
});

final notificationsRepositoryProvider = Provider<NotificationsRepository>((ref) {
  return NotificationsRepositoryImpl(
    NotificationsRemoteDataSource(ref.watch(apiClientProvider)),
    ref.watch(localCacheProvider),
    ref.watch(notificationServiceProvider),
  );
});
