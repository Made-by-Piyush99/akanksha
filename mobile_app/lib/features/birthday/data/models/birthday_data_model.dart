import '../../domain/entities/birthday_data.dart';

class GalleryPhotoModel extends GalleryPhoto {
  const GalleryPhotoModel({
    required super.id,
    required super.title,
    required super.description,
    required super.photoDate,
    required super.imageUrl,
  });

  factory GalleryPhotoModel.fromJson(Map<String, dynamic> json) {
    return GalleryPhotoModel(
      id: (json['id'] as num?)?.toInt() ?? 0,
      title: (json['title'] as String?) ?? '',
      description: (json['description'] as String?) ?? '',
      photoDate: (json['photoDate'] as String?) ?? '',
      imageUrl: (json['imageUrl'] as String?) ?? '',
    );
  }
}

class BirthdayWishModel extends BirthdayWish {
  const BirthdayWishModel({
    required super.id,
    required super.authorName,
    required super.relation,
    required super.message,
  });

  factory BirthdayWishModel.fromJson(Map<String, dynamic> json) {
    return BirthdayWishModel(
      id: (json['id'] as num?)?.toInt() ?? 0,
      authorName: (json['authorName'] as String?) ?? 'Friend',
      relation: (json['relation'] as String?) ?? '',
      message: (json['message'] as String?) ?? '',
    );
  }
}

class BirthdayDataModel extends BirthdayData {
  const BirthdayDataModel({
    required super.personName,
    required super.birthdayDate,
    required super.timezone,
    required super.shortGreeting,
    required super.mainMessage,
    required super.senderName,
    required super.profilePhotoUrl,
    required super.letterHeading,
    required super.letterBody,
    required super.surpriseHeading,
    required super.surpriseMessage,
    required super.surprisePhotoUrl,
    required super.cakeWishMessage,
    required super.primaryColorHex,
    required super.specialReasons,
    required super.photos,
    required super.wishes,
    super.fromOfflineCache,
  });

  factory BirthdayDataModel.fromJson(
    Map<String, dynamic> json, {
    bool fromOfflineCache = false,
  }) {
    final letter = (json['letter'] as Map<String, dynamic>?) ?? const {};
    final surprise = (json['surprise'] as Map<String, dynamic>?) ?? const {};
    final theme = (json['theme'] as Map<String, dynamic>?) ?? const {};
    final rawPhotos = (json['photos'] as List<dynamic>?) ?? const [];
    final rawWishes = (json['wishes'] as List<dynamic>?) ?? const [];
    final rawReasons = (json['specialReasons'] as List<dynamic>?) ?? const [];

    return BirthdayDataModel(
      personName: (json['personName'] as String?) ?? 'Friend',
      birthdayDate: (json['birthdayDate'] as String?) ?? '',
      timezone: (json['timezone'] as String?) ?? 'UTC',
      shortGreeting: (json['shortGreeting'] as String?) ?? '',
      mainMessage: (json['mainMessage'] as String?) ?? '',
      senderName: (json['senderName'] as String?) ?? '',
      profilePhotoUrl: json['profilePhotoUrl'] as String?,
      letterHeading: (letter['heading'] as String?) ?? 'A Personal Note',
      letterBody: (letter['body'] as String?) ?? '',
      surpriseHeading: (surprise['heading'] as String?) ?? 'Your Surprise',
      surpriseMessage: (surprise['message'] as String?) ?? '',
      surprisePhotoUrl: surprise['photoUrl'] as String?,
      cakeWishMessage: (json['cakeWishMessage'] as String?) ?? '',
      primaryColorHex: (theme['primaryColor'] as String?) ?? '#e06d78',
      specialReasons: rawReasons
          .whereType<Map<String, dynamic>>()
          .map((r) => (r['text'] as String?) ?? '')
          .where((t) => t.isNotEmpty)
          .toList(),
      photos: rawPhotos
          .whereType<Map<String, dynamic>>()
          .map(GalleryPhotoModel.fromJson)
          .toList(),
      wishes: rawWishes
          .whereType<Map<String, dynamic>>()
          .map(BirthdayWishModel.fromJson)
          .toList(),
      fromOfflineCache: fromOfflineCache,
    );
  }
}
