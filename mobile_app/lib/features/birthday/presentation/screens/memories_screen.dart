import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/config/app_config.dart';
import '../../../../core/providers/app_providers.dart';
import '../../domain/entities/birthday_data.dart';
import '../controllers/birthday_controller.dart';

class MemoriesScreen extends ConsumerWidget {
  const MemoriesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final birthdayAsync = ref.watch(birthdayControllerProvider);
    final cache = ref.watch(localCacheProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Memories & Wishes')),
      body: birthdayAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(err.toString(), textAlign: TextAlign.center),
                const SizedBox(height: 12),
                FilledButton(
                  onPressed: () =>
                      ref.read(birthdayControllerProvider.notifier).refresh(),
                  child: const Text('Retry'),
                ),
              ],
            ),
          ),
        ),
        data: (data) {
          return RefreshIndicator(
            onRefresh: () =>
                ref.read(birthdayControllerProvider.notifier).refresh(),
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(
                  'Photo Memories (${data.photos.length})',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 12),
                if (data.photos.isEmpty)
                  const Card(
                    child: Padding(
                      padding: EdgeInsets.all(20),
                      child: Text(
                        'No photos uploaded yet. Photos added from the web Admin panel appear here.',
                      ),
                    ),
                  )
                else
                  GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    gridDelegate:
                        const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      crossAxisSpacing: 12,
                      mainAxisSpacing: 12,
                      childAspectRatio: 0.85,
                    ),
                    itemCount: data.photos.length,
                    itemBuilder: (context, index) {
                      final photo = data.photos[index];
                      final url =
                          AppConfig.resolveMediaUrl(cache, photo.imageUrl);
                      return Semantics(
                        button: true,
                        label: 'View photo ${photo.title}',
                        child: Card(
                          clipBehavior: Clip.antiAlias,
                          child: InkWell(
                            onTap: () => _openPhotoViewer(context, photo, url),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                Expanded(
                                  child: CachedNetworkImage(
                                    imageUrl: url,
                                    memCacheWidth: 600,
                                    fit: BoxFit.cover,
                                    placeholder: (_, __) => const Center(
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                      ),
                                    ),
                                    errorWidget: (_, __, ___) =>
                                        const Icon(Icons.broken_image),
                                  ),
                                ),
                                Padding(
                                  padding: const EdgeInsets.all(10),
                                  child: Text(
                                    photo.title,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),

                const SizedBox(height: 24),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Wishes Wall (${data.wishes.length})',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    FilledButton.tonalIcon(
                      onPressed: () => _openAddWishSheet(context, ref),
                      icon: const Icon(Icons.add),
                      label: const Text('Add Wish'),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                for (final wish in data.wishes)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Card(
                      child: ListTile(
                        contentPadding: const EdgeInsets.all(16),
                        title: Text('"${wish.message}"'),
                        subtitle: Padding(
                          padding: const EdgeInsets.only(top: 6),
                          child: Text(
                            wish.relation.isNotEmpty
                                ? '${wish.authorName} • ${wish.relation}'
                                : wish.authorName,
                            style: const TextStyle(fontWeight: FontWeight.w600),
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          );
        },
      ),
    );
  }

  void _openPhotoViewer(
    BuildContext context,
    GalleryPhoto photo,
    String imageUrl,
  ) {
    showDialog<void>(
      context: context,
      builder: (ctx) => Dialog(
        clipBehavior: Clip.antiAlias,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            CachedNetworkImage(
              imageUrl: imageUrl,
              memCacheWidth: 1000,
              fit: BoxFit.contain,
            ),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    photo.title,
                    style: Theme.of(ctx).textTheme.titleMedium,
                  ),
                  if (photo.photoDate.isNotEmpty)
                    Text(
                      photo.photoDate,
                      style: Theme.of(ctx).textTheme.bodySmall,
                    ),
                  if (photo.description.isNotEmpty) ...[
                    const SizedBox(height: 6),
                    Text(photo.description),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _openAddWishSheet(BuildContext context, WidgetRef ref) {
    final nameCtrl = TextEditingController();
    final relCtrl = TextEditingController();
    final msgCtrl = TextEditingController();

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(
          left: 20,
          right: 20,
          top: 20,
          bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Post a Birthday Wish', style: Theme.of(ctx).textTheme.titleLarge),
            const SizedBox(height: 12),
            TextField(
              controller: nameCtrl,
              decoration: const InputDecoration(
                labelText: 'Your Name *',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: relCtrl,
              decoration: const InputDecoration(
                labelText: 'Relation (Optional)',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: msgCtrl,
              maxLines: 3,
              decoration: const InputDecoration(
                labelText: 'Birthday Wish *',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 14),
            FilledButton(
              onPressed: () async {
                if (nameCtrl.text.trim().isEmpty ||
                    msgCtrl.text.trim().isEmpty) {
                  return;
                }
                final navigator = Navigator.of(ctx);
                final messenger = ScaffoldMessenger.of(context);
                try {
                  final live = await ref
                      .read(birthdayControllerProvider.notifier)
                      .submitWish(
                        authorName: nameCtrl.text.trim(),
                        relation: relCtrl.text.trim(),
                        message: msgCtrl.text.trim(),
                      );
                  navigator.pop();
                  messenger.showSnackBar(
                    SnackBar(
                      content: Text(
                        live
                            ? 'Wish posted live!'
                            : 'Wish sent for admin approval!',
                      ),
                    ),
                  );
                } catch (e) {
                  messenger.showSnackBar(
                    SnackBar(content: Text('Failed: $e')),
                  );
                }
              },
              child: const Text('Submit Wish'),
            ),
          ],
        ),
      ),
    );
  }
}
