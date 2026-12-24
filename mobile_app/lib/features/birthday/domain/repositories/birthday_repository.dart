import '../entities/birthday_data.dart';

abstract class BirthdayRepository {
  Future<BirthdayData> fetchBirthday({bool forceRefresh = false});
  Future<BirthdayWish?> submitWish({
    required String authorName,
    required String relation,
    required String message,
  });
}
