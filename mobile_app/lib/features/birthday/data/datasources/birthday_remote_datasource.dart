import '../../../../core/network/api_client.dart';

class BirthdayRemoteDataSource {
  final ApiClient _client;

  BirthdayRemoteDataSource(this._client);

  Future<Map<String, dynamic>> getPublicBirthdayJson() async {
    final data = await _client.get('/api/public/birthday');
    return Map<String, dynamic>.from(data as Map);
  }

  Future<Map<String, dynamic>> postWish({
    required String authorName,
    required String relation,
    required String message,
  }) async {
    final data = await _client.post(
      '/api/public/wishes',
      data: {
        'authorName': authorName,
        'relation': relation,
        'message': message,
      },
    );
    return Map<String, dynamic>.from(data as Map);
  }
}
