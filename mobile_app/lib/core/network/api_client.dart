import 'package:dio/dio.dart';
import '../config/app_config.dart';
import '../errors/app_failure.dart';
import '../storage/local_cache_service.dart';

class ApiClient {
  final LocalCacheService _cache;
  late final Dio dio;

  ApiClient(this._cache) {
    dio = Dio(
      BaseOptions(
        connectTimeout: const Duration(seconds: 20),
        receiveTimeout: const Duration(seconds: 20),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ),
    );

    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          options.baseUrl = AppConfig.getBaseUrl(_cache);
          return handler.next(options);
        },
      ),
    );
  }

  Future<dynamic> get(String path, {Map<String, dynamic>? queryParameters}) async {
    try {
      final response = await dio.get(path, queryParameters: queryParameters);
      return _unwrap(response);
    } on DioException catch (e) {
      throw _mapError(e);
    }
  }

  Future<dynamic> post(String path, {dynamic data}) async {
    try {
      final response = await dio.post(path, data: data);
      return _unwrap(response);
    } on DioException catch (e) {
      throw _mapError(e);
    }
  }

  Future<dynamic> put(String path, {dynamic data}) async {
    try {
      final response = await dio.put(path, data: data);
      return _unwrap(response);
    } on DioException catch (e) {
      throw _mapError(e);
    }
  }

  Future<dynamic> delete(String path) async {
    try {
      final response = await dio.delete(path);
      return _unwrap(response);
    } on DioException catch (e) {
      throw _mapError(e);
    }
  }

  dynamic _unwrap(Response<dynamic> response) {
    final body = response.data;
    if (body is Map<String, dynamic> && body['success'] == true) {
      return body['data'];
    }
    throw ServerFailure(
      'Unexpected server response',
      statusCode: response.statusCode,
    );
  }

  AppFailure _mapError(DioException e) {
    if (e.type == DioExceptionType.connectionError ||
        e.type == DioExceptionType.connectionTimeout ||
        e.type == DioExceptionType.receiveTimeout) {
      return const ConnectionFailure();
    }
    final body = e.response?.data;
    if (body is Map<String, dynamic>) {
      final errorObj = body['error'];
      if (errorObj is Map<String, dynamic> && errorObj['message'] is String) {
        return ServerFailure(
          errorObj['message'] as String,
          statusCode: e.response?.statusCode,
        );
      }
    }
    return ServerFailure(
      e.message ?? 'Request failed',
      statusCode: e.response?.statusCode,
    );
  }
}
