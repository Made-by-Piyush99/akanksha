import '../../../../core/network/api_client.dart';

class NotesRemoteDataSource {
  final ApiClient _client;

  NotesRemoteDataSource(this._client);

  Future<List<Map<String, dynamic>>> fetchNotesJson() async {
    final data = await _client.get('/api/public/notes');
    return (data as List<dynamic>)
        .whereType<Map<String, dynamic>>()
        .toList();
  }

  Future<Map<String, dynamic>> createNoteJson({
    required String title,
    required String content,
    required String colorTag,
    required bool isPinned,
    String authorLabel = 'My Note',
  }) async {
    final data = await _client.post(
      '/api/public/notes',
      data: {
        'title': title,
        'content': content,
        'colorTag': colorTag,
        'isPinned': isPinned,
        'authorLabel': authorLabel,
      },
    );
    return Map<String, dynamic>.from(data as Map);
  }

  Future<Map<String, dynamic>> updateNoteJson({
    required int id,
    required String title,
    required String content,
    required String colorTag,
    required bool isPinned,
    required String authorLabel,
  }) async {
    final data = await _client.put(
      '/api/public/notes/$id',
      data: {
        'title': title,
        'content': content,
        'colorTag': colorTag,
        'isPinned': isPinned,
        'authorLabel': authorLabel,
      },
    );
    return Map<String, dynamic>.from(data as Map);
  }

  Future<void> deleteNote(int id) async {
    await _client.delete('/api/public/notes/$id');
  }
}
