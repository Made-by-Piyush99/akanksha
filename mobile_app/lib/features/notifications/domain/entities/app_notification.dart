class AppNotification {
  final int id;
  final String title;
  final String body;
  final String category;
  final String createdAt;

  const AppNotification({
    required this.id,
    required this.title,
    required this.body,
    required this.category,
    required this.createdAt,
  });
}
