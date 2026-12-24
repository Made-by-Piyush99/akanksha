import 'dart:async';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../../core/config/app_config.dart';
import '../../../../core/providers/app_providers.dart';
import '../../../../core/theme/app_theme.dart';
import '../../domain/entities/birthday_data.dart';
import '../controllers/birthday_controller.dart';

class CelebrateScreen extends ConsumerStatefulWidget {
  const CelebrateScreen({super.key});

  @override
  ConsumerState<CelebrateScreen> createState() => _CelebrateScreenState();
}

class _CelebrateScreenState extends ConsumerState<CelebrateScreen> {
  final List<bool> _litCandles = List.filled(5, true);
  bool _surpriseRevealed = false;
  int _reasonIndex = 0;
  Timer? _timer;
  Duration _remaining = Duration.zero;
  bool _isBirthdayToday = false;
  bool _isPast = false;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _updateCountdown(String birthdayDate) {
    final parsed = DateTime.tryParse(birthdayDate);
    if (parsed == null) {
      _remaining = Duration.zero;
      return;
    }
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final targetDay = DateTime(parsed.year, parsed.month, parsed.day);
    if (today == targetDay) {
      _isBirthdayToday = true;
      _isPast = false;
      _remaining = Duration.zero;
    } else if (today.isAfter(targetDay)) {
      _isBirthdayToday = false;
      _isPast = true;
      _remaining = Duration.zero;
    } else {
      _isBirthdayToday = false;
      _isPast = false;
      _remaining = targetDay.difference(now);
    }
  }

  @override
  Widget build(BuildContext context) {
    final birthdayAsync = ref.watch(birthdayControllerProvider);
    final cache = ref.watch(localCacheProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Birthday Surprise'),
        actions: [
          IconButton(
            tooltip: 'Open Full Web Celebration',
            icon: const Icon(Icons.open_in_browser),
            onPressed: () async {
              final uri = Uri.parse(AppConfig.getBaseUrl(cache));
              await launchUrl(uri, mode: LaunchMode.externalApplication);
            },
          ),
        ],
      ),
      body: birthdayAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.cloud_off, size: 48),
                const SizedBox(height: 12),
                Text(
                  'Could not connect to Render backend',
                  style: Theme.of(context).textTheme.titleMedium,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 8),
                Text(err.toString(), textAlign: TextAlign.center),
                const SizedBox(height: 16),
                FilledButton.icon(
                  onPressed: () =>
                      ref.read(birthdayControllerProvider.notifier).refresh(),
                  icon: const Icon(Icons.refresh),
                  label: const Text('Retry'),
                ),
              ],
            ),
          ),
        ),
        data: (data) {
          _updateCountdown(data.birthdayDate);
          final brand = Theme.of(context).extension<AppBrandTheme>();
          final primary = Theme.of(context).colorScheme.primary;
          final profileUrl =
              AppConfig.resolveMediaUrl(cache, data.profilePhotoUrl);
          final surpriseUrl =
              AppConfig.resolveMediaUrl(cache, data.surprisePhotoUrl);
          final allCandlesBlown = _litCandles.every((lit) => !lit);

          return RefreshIndicator(
            onRefresh: () =>
                ref.read(birthdayControllerProvider.notifier).refresh(),
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                if (data.fromOfflineCache)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: MaterialBanner(
                      content: const Text(
                        'Offline mode: showing cached celebration data.',
                      ),
                      actions: [
                        TextButton(
                          onPressed: () => ref
                              .read(birthdayControllerProvider.notifier)
                              .refresh(),
                          child: const Text('Sync'),
                        ),
                      ],
                    ),
                  ),

                // Hero Card
                Card(
                  color: brand?.softTint,
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        if (profileUrl.isNotEmpty)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 14),
                            child: ClipOval(
                              child: CachedNetworkImage(
                                imageUrl: profileUrl,
                                width: 108,
                                height: 108,
                                memCacheWidth: 320,
                                fit: BoxFit.cover,
                                errorWidget: (_, __, ___) =>
                                    const Icon(Icons.cake, size: 54),
                              ),
                            ),
                          ),
                        Text(
                          'Happy Birthday, ${data.personName}!',
                          style: Theme.of(context)
                              .textTheme
                              .headlineMedium
                              ?.copyWith(fontWeight: FontWeight.bold),
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          data.shortGreeting,
                          style: Theme.of(context).textTheme.titleMedium,
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          data.mainMessage,
                          textAlign: TextAlign.center,
                        ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 16),

                // Countdown Card
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        Text(
                          _isBirthdayToday
                              ? 'Today Is Your Big Day!'
                              : _isPast
                                  ? 'The Celebration Lives On'
                                  : 'Countdown (${data.birthdayDate})',
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                        const SizedBox(height: 12),
                        if (!_isBirthdayToday && !_isPast)
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                            children: [
                              _CountdownChip(
                                label: 'Days',
                                value: _remaining.inDays,
                              ),
                              _CountdownChip(
                                label: 'Hours',
                                value: _remaining.inHours % 24,
                              ),
                              _CountdownChip(
                                label: 'Mins',
                                value: _remaining.inMinutes % 60,
                              ),
                              _CountdownChip(
                                label: 'Secs',
                                value: _remaining.inSeconds % 60,
                              ),
                            ],
                          )
                        else
                          Text(
                            _isBirthdayToday
                                ? 'Happy Birthday ${data.personName}! Have the sweetest day!'
                                : 'Every memory here is yours to revisit anytime.',
                            textAlign: TextAlign.center,
                          ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 16),

                // Personal Letter Card
                Card(
                  child: ListTile(
                    contentPadding: const EdgeInsets.all(16),
                    leading: CircleAvatar(
                      backgroundColor: brand?.softTint,
                      child: Icon(Icons.mail, color: primary),
                    ),
                    title: Text(data.letterHeading),
                    subtitle: Text('From: ${data.senderName} — Tap to read'),
                    onTap: () => _showLetterDialog(context, data),
                  ),
                ),

                const SizedBox(height: 16),

                // Interactive Candles Card
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        Text(
                          'Blow Out the Candles',
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                        const SizedBox(height: 6),
                        const Text('Tap each candle flame to make a wish'),
                        const SizedBox(height: 16),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                          children: List.generate(5, (i) {
                            final isLit = _litCandles[i];
                            return Semantics(
                              button: true,
                              label: isLit
                                  ? 'Candle ${i + 1} lit. Double tap to blow out.'
                                  : 'Candle ${i + 1} blown out.',
                              child: InkWell(
                                borderRadius: BorderRadius.circular(12),
                                onTap: () {
                                  setState(() => _litCandles[i] = false);
                                },
                                child: ConstrainedBox(
                                  constraints: const BoxConstraints(
                                    minWidth: 48,
                                    minHeight: 64,
                                  ),
                                  child: Column(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(
                                        isLit
                                            ? Icons.local_fire_department
                                            : Icons.air,
                                        color: isLit ? Colors.orange : Colors.grey,
                                        size: 28,
                                      ),
                                      Container(
                                        width: 14,
                                        height: 36,
                                        decoration: BoxDecoration(
                                          color: i.isEven
                                              ? primary
                                              : Colors.amber.shade600,
                                          borderRadius: BorderRadius.circular(4),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            );
                          }),
                        ),
                        if (allCandlesBlown) ...[
                          const SizedBox(height: 14),
                          Text(
                            data.cakeWishMessage.isNotEmpty
                                ? data.cakeWishMessage
                                : 'May all your birthday wishes come true, ${data.personName}!',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontWeight: FontWeight.w600,
                              color: primary,
                            ),
                          ),
                          const SizedBox(height: 8),
                          TextButton.icon(
                            onPressed: () {
                              setState(() {
                                for (var i = 0; i < _litCandles.length; i++) {
                                  _litCandles[i] = true;
                                }
                              });
                            },
                            icon: const Icon(Icons.refresh),
                            label: const Text('Relight Candles'),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),

                if (data.specialReasons.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: Column(
                        children: [
                          Text(
                            'Sweet Notes Jar',
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                          const SizedBox(height: 12),
                          Text(
                            '"${data.specialReasons[_reasonIndex % data.specialReasons.length]}"',
                            style: Theme.of(context).textTheme.titleMedium,
                            textAlign: TextAlign.center,
                          ),
                          const SizedBox(height: 12),
                          FilledButton.tonalIcon(
                            onPressed: () {
                              setState(() => _reasonIndex++);
                            },
                            icon: const Icon(Icons.auto_awesome),
                            label: const Text('Pull Another Note'),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],

                const SizedBox(height: 16),

                // Surprise Card
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        Icon(Icons.card_giftcard, size: 40, color: primary),
                        const SizedBox(height: 10),
                        Text(
                          _surpriseRevealed
                              ? data.surpriseHeading
                              : 'One Last Surprise',
                          style: Theme.of(context).textTheme.titleLarge,
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: 10),
                        if (_surpriseRevealed) ...[
                          if (surpriseUrl.isNotEmpty)
                            Padding(
                              padding: const EdgeInsets.only(bottom: 12),
                              child: ClipRRect(
                                borderRadius: BorderRadius.circular(16),
                                child: CachedNetworkImage(
                                  imageUrl: surpriseUrl,
                                  memCacheWidth: 800,
                                  fit: BoxFit.cover,
                                ),
                              ),
                            ),
                          Text(
                            data.surpriseMessage,
                            textAlign: TextAlign.center,
                          ),
                        ] else
                          FilledButton.icon(
                            onPressed: () =>
                                setState(() => _surpriseRevealed = true),
                            icon: const Icon(Icons.celebration),
                            label: const Text('Reveal Surprise'),
                          ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 24),
              ],
            ),
          );
        },
      ),
    );
  }

  void _showLetterDialog(BuildContext context, BirthdayData data) {
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(data.letterHeading),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(data.letterBody),
              const SizedBox(height: 16),
              Text(
                'From: ${data.senderName}',
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }
}

class _CountdownChip extends StatelessWidget {
  final String label;
  final int value;

  const _CountdownChip({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    final brand = Theme.of(context).extension<AppBrandTheme>();
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: brand?.softTint,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        children: [
          Text(
            value.toString().padLeft(2, '0'),
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
          ),
          Text(label, style: Theme.of(context).textTheme.labelSmall),
        ],
      ),
    );
  }
}
