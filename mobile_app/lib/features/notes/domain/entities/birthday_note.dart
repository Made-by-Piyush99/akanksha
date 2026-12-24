class BirthdayNote {
  final int id;
  final String title;
  final String content;
  final String colorTag;
  final bool isPinned;
  final String authorLabel;
  final String updatedAt;
  final bool isPendingSync;

  const BirthdayNote({
    required this.id,
    required this.title,
    required this.content,
    required this.colorTag,
    required this.isPinned,
    required this.authorLabel,
    required this.updatedAt,
    this.isPendingSync = false,
  });

  BirthdayNote copyWith({
    int? id,
    String? title,
    String? content,
    String? colorTag,
    bool? isPinned,
    String? authorLabel,
    String? updatedAt,
    bool? isPendingSync,
  }) {
    return BirthdayNote(
      id: id ?? this.id,
      title: title ?? this.title,
      content: content ?? this.content,
      colorTag: colorTag ?? this.colorTag,
      isPinned: isPinned ?? this.isPinned,
      authorLabel: authorLabel ?? this.authorLabel,
      updatedAt: updatedAt ?? this.updatedAt,
      isPendingSync: isPendingSync ?? this.isPendingSync,
    );
  }
}
