import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/providers/app_providers.dart';
import '../../domain/entities/birthday_note.dart';

class NotesController extends AsyncNotifier<List<BirthdayNote>> {
  @override
  Future<List<BirthdayNote>> build() {
    return ref.read(notesRepositoryProvider).fetchNotes();
  }

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(
      () => ref.read(notesRepositoryProvider).fetchNotes(),
    );
  }

  Future<void> addNote({
    required String title,
    required String content,
    required String colorTag,
    required bool isPinned,
  }) async {
    final created = await ref.read(notesRepositoryProvider).createNote(
          title: title,
          content: content,
          colorTag: colorTag,
          isPinned: isPinned,
        );
    final current = state.valueOrNull ?? const <BirthdayNote>[];
    final next = [created, ...current];
    _sortAndSet(next);
  }

  Future<void> editNote(BirthdayNote updatedInput) async {
    final updated = await ref.read(notesRepositoryProvider).updateNote(updatedInput);
    final current = state.valueOrNull ?? const <BirthdayNote>[];
    final next = current.map((n) => n.id == updated.id ? updated : n).toList();
    _sortAndSet(next);
  }

  Future<void> togglePin(BirthdayNote note) {
    return editNote(note.copyWith(isPinned: !note.isPinned));
  }

  Future<void> removeNote(int id) async {
    await ref.read(notesRepositoryProvider).deleteNote(id);
    final current = state.valueOrNull ?? const <BirthdayNote>[];
    _sortAndSet(current.where((n) => n.id != id).toList());
  }

  void _sortAndSet(List<BirthdayNote> list) {
    final sorted = [...list]..sort((a, b) {
        if (a.isPinned != b.isPinned) return a.isPinned ? -1 : 1;
        return b.id.compareTo(a.id);
      });
    state = AsyncValue.data(sorted);
  }
}

final notesControllerProvider =
    AsyncNotifierProvider<NotesController, List<BirthdayNote>>(
  NotesController.new,
);
