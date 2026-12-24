import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/config/app_config.dart';
import '../../../../core/providers/app_providers.dart';
import '../../../birthday/presentation/controllers/birthday_controller.dart';
import '../../../notes/presentation/controllers/notes_controller.dart';
import '../controllers/notifications_controller.dart';

class AlertsSettingsScreen extends ConsumerStatefulWidget {
  const AlertsSettingsScreen({super.key});

  @override
  ConsumerState<AlertsSettingsScreen> createState() =>
      _AlertsSettingsScreenState();
}

class _AlertsSettingsScreenState extends ConsumerState<AlertsSettingsScreen> {
  late TextEditingController _urlCtrl;

  @override
  void initState() {
    super.initState();
    final cache = ref.read(localCacheProvider);
    _urlCtrl = TextEditingController(text: AppConfig.getBaseUrl(cache));
  }

  @override
  void dispose() {
    _urlCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final notifsAsync = ref.watch(notificationsControllerProvider);
    final cache = ref.watch(localCacheProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Alerts & Render Link'),
        actions: [
          IconButton(
            tooltip: 'Check for new Admin notifications',
            icon: const Icon(Icons.notifications_active),
            onPressed: () => ref
                .read(notificationsControllerProvider.notifier)
                .checkForNew(notifyNew: true),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => ref
            .read(notificationsControllerProvider.notifier)
            .checkForNew(notifyNew: true),
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            // Render URL Config Card
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Render Backend Connection',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'Paste your live Render HTTPS URL here to sync website content, notes, and admin alerts.',
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _urlCtrl,
                      keyboardType: TextInputType.url,
                      decoration: const InputDecoration(
                        labelText: 'Render Backend URL',
                        hintText: 'https://your-service.onrender.com',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Expanded(
                          child: FilledButton(
                            onPressed: () async {
                              final url = _urlCtrl.text.trim();
                              if (!url.startsWith('http')) return;
                              await cache.setCustomBaseUrl(url);
                              await Future.wait<void>([
                                ref
                                    .read(birthdayControllerProvider.notifier)
                                    .refresh(),
                                ref
                                    .read(notesControllerProvider.notifier)
                                    .refresh(),
                                ref
                                    .read(
                                        notificationsControllerProvider.notifier)
                                    .checkForNew(notifyNew: true),
                              ]);
                              if (!context.mounted) return;
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                  content: Text('Connected & synced with Render!'),
                                ),
                              );
                            },
                            child: const Text('Save & Sync Now'),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 16),

            // Notification Permission & Test Banner
            Card(
              child: ListTile(
                leading: const Icon(Icons.notifications_outlined),
                title: const Text('Enable Android Notifications'),
                subtitle: const Text(
                  'Checks Render every 15 mins in background + on app refresh',
                ),
                trailing: FilledButton.tonal(
                  onPressed: () async {
                    final service = ref.read(notificationServiceProvider);
                    await service.requestPermissions();
                    await service.showLocalNotification(
                      id: 9999,
                      title: 'Notifications Active!',
                      body: 'Alerts sent from your Admin panel will appear here.',
                    );
                  },
                  child: const Text('Enable'),
                ),
              ),
            ),

            const SizedBox(height: 20),
            Text(
              'Admin Notifications Inbox',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 10),

            notifsAsync.when(
              loading: () => const Center(
                child: Padding(
                  padding: EdgeInsets.all(24),
                  child: CircularProgressIndicator(),
                ),
              ),
              error: (err, _) => Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Text('Could not fetch alerts: $err'),
                ),
              ),
              data: (list) {
                if (list.isEmpty) {
                  return const Card(
                    child: Padding(
                      padding: EdgeInsets.all(20),
                      child: Text(
                        'No notifications yet. Send one from your Admin Dashboard!',
                      ),
                    ),
                  );
                }
                return Column(
                  children: list
                      .map(
                        (n) => Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: Card(
                            child: ListTile(
                              leading: const CircleAvatar(
                                child: Icon(Icons.campaign_outlined),
                              ),
                              title: Text(
                                n.title,
                                style: const TextStyle(
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              subtitle: Padding(
                                padding: const EdgeInsets.only(top: 4),
                                child: Text('${n.body}\n[${n.category}]'),
                              ),
                              isThreeLine: true,
                            ),
                          ),
                        ),
                      )
                      .toList(),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
