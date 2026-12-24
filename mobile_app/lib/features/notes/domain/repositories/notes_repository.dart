import '../entities/birthday_note.dart';

abstract class NotesRepository {
  Future<List<BirthdayNote>> fetchNotes();
  Future<BirthdayNote> createNote({
    required String title,
    required String content,
    required String colorTag,
    required bool isPinned,
  });
  Future<BirthdayNote> updateNote(BirthdayNote note);
  Future<void> deleteNote(int id);
}
