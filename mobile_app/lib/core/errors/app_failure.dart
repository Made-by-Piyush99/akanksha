class AppFailure implements Exception {
  final String message;
  final int? statusCode;

  const AppFailure(this.message, {this.statusCode});

  @override
  String toString() => message;
}

class ConnectionFailure extends AppFailure {
  const ConnectionFailure([
    super.message = 'No internet connection. Showing saved offline data.',
  ]);
}

class ServerFailure extends AppFailure {
  const ServerFailure(super.message, {super.statusCode});
}
