import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/entities/birthday_note.dart';
import '../controllers/notes_controller.dart';

class NotesScreen extends ConsumerStatefulWidget {
  const NotesScreen({super.key});

  @override
  ConsumerState<NotesScreen> createState() => _NotesScreenState();
}

class _NotesScreenState extends ConsumerState<NotesScreen> {
  String _search = '';

  static const Map<String, Color> _noteColors = {
    'rose': Color(0xFFFFEEF0),
    'amber': Color(0xFFFFF6E5),
    'lavender': Color(0xFFF3EEFF),
    'mint': Color(0xFFE9F8F2),
    'sky': Color(0xFFEAF4FF),
  };

  @override
  Widget build(BuildContext context) {
    final notesAsync = ref.watch(notesControllerProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Birthday Notes'),
        actions: [
          IconButton(
            tooltip: 'Sync Notes with Render Backend',
            icon: const Icon(Icons.sync),
            onPressed: () =>
                ref.read(notesControllerProvider.notifier).refresh(),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openNoteEditor(context),
        icon: const Icon(Icons.edit_note),
        label: const Text('New Note'),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
            child: TextField(
              onChanged: (v) => setState(() => _search = v.trim().toLowerCase()),
              decoration: InputDecoration(
                hintText: 'Search your notes...',
                prefixIcon: const Icon(Icons.search),
                filled: true,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
          ),
          Expanded(
            child: notesAsync.when(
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
                        onPressed: () => ref
                            .read(notesControllerProvider.notifier)
                            .refresh(),
                        child: const Text('Retry'),
                      ),
                    ],
                  ),
                ),
              ),
              data: (notes) {
                final filtered = _search.isEmpty
                    ? notes
                    : notes
                        .where(
                          (n) =>
                              n.title.toLowerCase().contains(_search) ||
                              n.content.toLowerCase().contains(_search),
                        )
                        .toList();

                if (filtered.isEmpty) {
                  return const Center(
                    child: Text('No notes yet. Tap "New Note" to write one!'),
                  );
                }

                return RefreshIndicator(
                  onRefresh: () =>
                      ref.read(notesControllerProvider.notifier).refresh(),
                  child: ListView.builder(
                    padding: const EdgeInsets.fromLTRB(16, 4, 16, 96),
                    itemCount: filtered.length,
                    itemBuilder: (context, index) {
                      final note = filtered[index];
                      final bg =
                          _noteColors[note.colorTag] ?? _noteColors['rose']!;
                      final isDark =
                          Theme.of(context).brightness == Brightness.dark;

                      return Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Card(
                          color: isDark ? null : bg,
                          child: InkWell(
                            borderRadius: BorderRadius.circular(24),
                            onTap: () => _openNoteEditor(context, existing: note),
                            child: Padding(
                              padding: const EdgeInsets.all(16),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Expanded(
                                        child: Text(
                                          note.title,
                                          style: Theme.of(context)
                                              .textTheme
                                              .titleMedium
                                              ?.copyWith(
                                                fontWeight: FontWeight.bold,
                                              ),
                                        ),
                                      ),
                                      IconButton(
                                        tooltip: note.isPinned
                                            ? 'Unpin note'
                                            : 'Pin note',
                                        icon: Icon(
                                          note.isPinned
                                              ? Icons.push_pin
                                              : Icons.push_pin_outlined,
                                        ),
                                        onPressed: () => ref
                                            .read(notesControllerProvider.notifier)
                                            .togglePin(note),
                                      ),
                                      IconButton(
                                        tooltip: 'Delete note',
                                        icon: const Icon(Icons.delete_outline),
                                        onPressed: () => ref
                                            .read(notesControllerProvider.notifier)
                                            .removeNote(note.id),
                                      ),
                                    ],
                                  ),
                                  if (note.content.isNotEmpty) ...[
                                    const SizedBox(height: 6),
                                    Text(note.content),
                                  ],
                                  const SizedBox(height: 10),
                                  Row(
                                    children: [
                                      Chip(
                                        label: Text(note.authorLabel),
                                        visualDensity: VisualDensity.compact,
                                      ),
                                      if (note.isPendingSync) ...[
                                        const SizedBox(width: 8),
                                        const Text(
                                          'Offline (pending sync)',
                                          style: TextStyle(fontSize: 12),
                                        ),
                                      ],
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  void _openNoteEditor(BuildContext context, {BirthdayNote? existing}) {
    final titleCtrl = TextEditingController(text: existing?.title ?? '');
    final contentCtrl = TextEditingController(text: existing?.content ?? '');
    var colorTag = existing?.colorTag ?? 'rose';
    var isPinned = existing?.isPinned ?? false;

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.only(
            left: 20,
            right: 20,
            top: 20,
            bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  existing == null ? 'New Birthday Note' : 'Edit Note',
                  style: Theme.of(ctx).textTheme.titleLarge,
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: titleCtrl,
                  decoration: const InputDecoration(
                    labelText: 'Title *',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: contentCtrl,
                  maxLines: 5,
                  decoration: const InputDecoration(
                    labelText: 'Write your note, wishlist, or memory...',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  children: _noteColors.keys.map((key) {
                    return ChoiceChip(
                      label: Text(key.toUpperCase()),
                      selected: colorTag == key,
                      onSelected: (_) => setModalState(() => colorTag = key),
                    );
                  }).toList(),
                ),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Pin note to top'),
                  value: isPinned,
                  onChanged: (v) => setModalState(() => isPinned = v),
                ),
                const SizedBox(height: 10),
                FilledButton(
                  onPressed: () async {
                    final title = titleCtrl.text.trim();
                    if (title.isEmpty) return;
                    final content = contentCtrl.text.trim();
                    final navigator = Navigator.of(ctx);

                    if (existing == null) {
                      await ref.read(notesControllerProvider.notifier).addNote(
                            title: title,
                            content: content,
                            colorTag: colorTag,
                            isPinned: isPinned,
                          );
                    } else {
                      await ref.read(notesControllerProvider.notifier).editNote(
                            existing.copyWith(
                              title: title,
                              content: content,
                              colorTag: colorTag,
                              isPinned: isPinned,
                            ),
                          );
                    }
                    navigator.pop();
                  },
                  child: Text(existing == null ? 'Save Note' : 'Update Note'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
