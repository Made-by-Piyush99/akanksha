import '../../domain/entities/birthday_note.dart';

class BirthdayNoteModel extends BirthdayNote {
  const BirthdayNoteModel({
    required super.id,
    required super.title,
    required super.content,
    required super.colorTag,
    required super.isPinned,
    required super.authorLabel,
    required super.updatedAt,
    super.isPendingSync,
  });

  factory BirthdayNoteModel.fromJson(Map<String, dynamic> json) {
    return BirthdayNoteModel(
      id: (json['id'] as num?)?.toInt() ?? 0,
      title: (json['title'] as String?) ?? '',
      content: (json['content'] as String?) ?? '',
      colorTag: (json['colorTag'] as String?) ?? 'rose',
      isPinned: (json['isPinned'] as bool?) ?? false,
      authorLabel: (json['authorLabel'] as String?) ?? 'My Note',
      updatedAt: (json['updatedAt'] as String?) ?? '',
      isPendingSync: (json['isPendingSync'] as bool?) ?? false,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'content': content,
        'colorTag': colorTag,
        'isPinned': isPinned,
        'authorLabel': authorLabel,
        'updatedAt': updatedAt,
        'isPendingSync': isPendingSync,
      };
}
