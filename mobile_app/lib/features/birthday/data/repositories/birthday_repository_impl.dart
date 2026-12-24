import 'dart:convert';
import '../../../../core/storage/local_cache_service.dart';
import '../../domain/entities/birthday_data.dart';
import '../../domain/repositories/birthday_repository.dart';
import '../datasources/birthday_remote_datasource.dart';
import '../models/birthday_data_model.dart';

class BirthdayRepositoryImpl implements BirthdayRepository {
  final BirthdayRemoteDataSource _remote;
  final LocalCacheService _cache;

  BirthdayRepositoryImpl(this._remote, this._cache);

  @override
  Future<BirthdayData> fetchBirthday({bool forceRefresh = false}) async {
    try {
      final jsonMap = await _remote.getPublicBirthdayJson();
      await _cache.saveBirthdayJson(jsonEncode(jsonMap));
      return BirthdayDataModel.fromJson(jsonMap);
    } catch (_) {
      final cachedRaw = _cache.getBirthdayJson();
      if (cachedRaw != null) {
        final decoded = jsonDecode(cachedRaw) as Map<String, dynamic>;
        return BirthdayDataModel.fromJson(decoded, fromOfflineCache: true);
      }
      rethrow;
    }
  }

  @override
  Future<BirthdayWish?> submitWish({
    required String authorName,
    required String relation,
    required String message,
  }) async {
    final res = await _remote.postWish(
      authorName: authorName,
      relation: relation,
      message: message,
    );
    final requiresApproval = (res['requiresApproval'] as bool?) ?? false;
    if (requiresApproval) return null;
    final wishJson = res['wish'] as Map<String, dynamic>?;
    return wishJson != null ? BirthdayWishModel.fromJson(wishJson) : null;
  }
}
