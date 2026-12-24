import 'package:flutter/material.dart';

@immutable
class AppBrandTheme extends ThemeExtension<AppBrandTheme> {
  final Color softTint;
  final Color cardBorder;
  final double cardRadius;

  const AppBrandTheme({
    required this.softTint,
    required this.cardBorder,
    required this.cardRadius,
  });

  @override
  AppBrandTheme copyWith({
    Color? softTint,
    Color? cardBorder,
    double? cardRadius,
  }) {
    return AppBrandTheme(
      softTint: softTint ?? this.softTint,
      cardBorder: cardBorder ?? this.cardBorder,
      cardRadius: cardRadius ?? this.cardRadius,
    );
  }

  @override
  AppBrandTheme lerp(ThemeExtension<AppBrandTheme>? other, double t) {
    if (other is! AppBrandTheme) return this;
    return AppBrandTheme(
      softTint: Color.lerp(softTint, other.softTint, t)!,
      cardBorder: Color.lerp(cardBorder, other.cardBorder, t)!,
      cardRadius: cardRadius + (other.cardRadius - cardRadius) * t,
    );
  }
}

class AppTheme {
  static Color parseHexColor(String? hex, {Color fallback = const Color(0xFFE06D78)}) {
    if (hex == null) return fallback;
    final clean = hex.replaceAll('#', '').trim();
    if (clean.length != 6) return fallback;
    final parsed = int.tryParse('FF$clean', radix: 16);
    return parsed != null ? Color(parsed) : fallback;
  }

  static ThemeData light({Color seedColor = const Color(0xFFE06D78)}) {
    final scheme = ColorScheme.fromSeed(
      seedColor: seedColor,
      brightness: Brightness.light,
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: const Color(0xFFFDF8F5),
      cardTheme: CardThemeData(
        elevation: 0,
        color: Colors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
          side: BorderSide(color: seedColor.withValues(alpha: 0.22)),
        ),
      ),
      extensions: [
        AppBrandTheme(
          softTint: seedColor.withValues(alpha: 0.12),
          cardBorder: seedColor.withValues(alpha: 0.22),
          cardRadius: 24,
        ),
      ],
    );
  }

  static ThemeData dark({Color seedColor = const Color(0xFFE06D78)}) {
    final scheme = ColorScheme.fromSeed(
      seedColor: seedColor,
      brightness: Brightness.dark,
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      extensions: [
        AppBrandTheme(
          softTint: seedColor.withValues(alpha: 0.22),
          cardBorder: seedColor.withValues(alpha: 0.35),
          cardRadius: 24,
        ),
      ],
    );
  }
}
