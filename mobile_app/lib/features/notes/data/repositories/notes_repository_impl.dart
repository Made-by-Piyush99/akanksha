import 'dart:convert';
import '../../../../core/storage/local_cache_service.dart';
import '../../domain/entities/birthday_note.dart';
import '../../domain/repositories/notes_repository.dart';
import '../datasources/notes_remote_datasource.dart';
import '../models/birthday_note_model.dart';

class NotesRepositoryImpl implements NotesRepository {
  final NotesRemoteDataSource _remote;
  final LocalCacheService _cache;

  NotesRepositoryImpl(this._remote, this._cache);

  List<BirthdayNoteModel> _readLocal() {
    final raw = _cache.getNotesJson();
    if (raw == null || raw.isEmpty) return [];
    final decoded = jsonDecode(raw) as List<dynamic>;
    return decoded
        .whereType<Map<String, dynamic>>()
        .map(BirthdayNoteModel.fromJson)
        .toList();
  }

  Future<void> _saveLocal(List<BirthdayNoteModel> list) async {
    await _cache.saveNotesJson(jsonEncode(list.map((n) => n.toJson()).toList()));
  }

  @override
  Future<List<BirthdayNote>> fetchNotes() async {
    final localBefore = _readLocal();
    final pendingNotes = localBefore.where((n) => n.isPendingSync).toList();

    try {
      // Push any offline-created notes first
      for (final pending in pendingNotes) {
        await _remote.createNoteJson(
          title: pending.title,
          content: pending.content,
          colorTag: pending.colorTag,
          isPinned: pending.isPinned,
          authorLabel: pending.authorLabel,
        );
      }

      final remoteList = await _remote.fetchNotesJson();
      final models = remoteList.map(BirthdayNoteModel.fromJson).toList();
      await _saveLocal(models);
      return models;
    } catch (_) {
      if (localBefore.isNotEmpty) return localBefore;
      rethrow;
    }
  }

  @override
  Future<BirthdayNote> createNote({
    required String title,
    required String content,
    required String colorTag,
    required bool isPinned,
  }) async {
    final existing = _readLocal();
    try {
      final createdJson = await _remote.createNoteJson(
        title: title,
        content: content,
        colorTag: colorTag,
        isPinned: isPinned,
      );
      final created = BirthdayNoteModel.fromJson(createdJson);
      await _saveLocal([created, ...existing]);
      return created;
    } catch (_) {
      // Save offline with a negative temporary ID and mark pending sync
      final temp = BirthdayNoteModel(
        id: -DateTime.now().millisecondsSinceEpoch,
        title: title,
        content: content,
        colorTag: colorTag,
        isPinned: isPinned,
        authorLabel: 'My Note',
        updatedAt: DateTime.now().toIso8601String(),
        isPendingSync: true,
      );
      await _saveLocal([temp, ...existing]);
      return temp;
    }
  }

  @override
  Future<BirthdayNote> updateNote(BirthdayNote note) async {
    final existing = _readLocal();
    if (note.id <= 0) {
      // Local-only pending note
      final updatedLocal = BirthdayNoteModel(
        id: note.id,
        title: note.title,
        content: note.content,
        colorTag: note.colorTag,
        isPinned: note.isPinned,
        authorLabel: note.authorLabel,
        updatedAt: DateTime.now().toIso8601String(),
        isPendingSync: true,
      );
      await _saveLocal(
        existing.map((n) => n.id == note.id ? updatedLocal : n).toList(),
      );
      return updatedLocal;
    }

    final updatedJson = await _remote.updateNoteJson(
      id: note.id,
      title: note.title,
      content: note.content,
      colorTag: note.colorTag,
      isPinned: note.isPinned,
      authorLabel: note.authorLabel,
    );
    final updated = BirthdayNoteModel.fromJson(updatedJson);
    await _saveLocal(existing.map((n) => n.id == note.id ? updated : n).toList());
    return updated;
  }

  @override
  Future<void> deleteNote(int id) async {
    final existing = _readLocal();
    if (id > 0) {
      await _remote.deleteNote(id);
    }
    await _saveLocal(existing.where((n) => n.id != id).toList());
  }
}
