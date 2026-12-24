import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/providers/app_providers.dart';
import '../../domain/entities/birthday_data.dart';

class BirthdayController extends AsyncNotifier<BirthdayData> {
  @override
  Future<BirthdayData> build() {
    return ref.read(birthdayRepositoryProvider).fetchBirthday();
  }

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(
      () => ref.read(birthdayRepositoryProvider).fetchBirthday(forceRefresh: true),
    );
  }

  Future<bool> submitWish({
    required String authorName,
    required String relation,
    required String message,
  }) async {
    final added = await ref.read(birthdayRepositoryProvider).submitWish(
          authorName: authorName,
          relation: relation,
          message: message,
        );
    if (added != null && state.hasValue) {
      final current = state.requireValue;
      state = AsyncValue.data(
        BirthdayData(
          personName: current.personName,
          birthdayDate: current.birthdayDate,
          timezone: current.timezone,
          shortGreeting: current.shortGreeting,
          mainMessage: current.mainMessage,
          senderName: current.senderName,
          profilePhotoUrl: current.profilePhotoUrl,
          letterHeading: current.letterHeading,
          letterBody: current.letterBody,
          surpriseHeading: current.surpriseHeading,
          surpriseMessage: current.surpriseMessage,
          surprisePhotoUrl: current.surprisePhotoUrl,
          cakeWishMessage: current.cakeWishMessage,
          primaryColorHex: current.primaryColorHex,
          specialReasons: current.specialReasons,
          photos: current.photos,
          wishes: [added, ...current.wishes],
          fromOfflineCache: current.fromOfflineCache,
        ),
      );
      return true;
    }
    return false;
  }
}

final birthdayControllerProvider =
    AsyncNotifierProvider<BirthdayController, BirthdayData>(
  BirthdayController.new,
);
