import '../../../../core/network/api_client.dart';

class NotificationsRemoteDataSource {
  final ApiClient _client;

  NotificationsRemoteDataSource(this._client);

  Future<List<Map<String, dynamic>>> fetchNotificationsJson({int sinceId = 0}) async {
    final data = await _client.get(
      '/api/public/notifications',
      queryParameters: sinceId > 0 ? {'sinceId': sinceId} : null,
    );
    return (data as List<dynamic>)
        .whereType<Map<String, dynamic>>()
        .toList();
  }
}
