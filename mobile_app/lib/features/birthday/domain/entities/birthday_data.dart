class GalleryPhoto {
  final int id;
  final String title;
  final String description;
  final String photoDate;
  final String imageUrl;

  const GalleryPhoto({
    required this.id,
    required this.title,
    required this.description,
    required this.photoDate,
    required this.imageUrl,
  });
}

class BirthdayWish {
  final int id;
  final String authorName;
  final String relation;
  final String message;

  const BirthdayWish({
    required this.id,
    required this.authorName,
    required this.relation,
    required this.message,
  });
}

class BirthdayData {
  final String personName;
  final String birthdayDate;
  final String timezone;
  final String shortGreeting;
  final String mainMessage;
  final String senderName;
  final String? profilePhotoUrl;
  final String letterHeading;
  final String letterBody;
  final String surpriseHeading;
  final String surpriseMessage;
  final String? surprisePhotoUrl;
  final String cakeWishMessage;
  final String primaryColorHex;
  final List<String> specialReasons;
  final List<GalleryPhoto> photos;
  final List<BirthdayWish> wishes;
  final bool fromOfflineCache;

  const BirthdayData({
    required this.personName,
    required this.birthdayDate,
    required this.timezone,
    required this.shortGreeting,
    required this.mainMessage,
    required this.senderName,
    required this.profilePhotoUrl,
    required this.letterHeading,
    required this.letterBody,
    required this.surpriseHeading,
    required this.surpriseMessage,
    required this.surprisePhotoUrl,
    required this.cakeWishMessage,
    required this.primaryColorHex,
    required this.specialReasons,
    required this.photos,
    required this.wishes,
    this.fromOfflineCache = false,
  });
}
