import 'package:flutter/material.dart';
import 'package:sipres_gate_kiosk/features/scanner/controllers/scanner_controller.dart';
import 'package:sipres_gate_kiosk/features/scanner/widgets/result_state.dart';

/// A widget that displays the latest scan result at the bottom of the screen.
/// It listens to [ScannerController.resultNotifier] and updates automatically.
class ResultCard extends StatelessWidget {
  final ScannerController controller;
  const ResultCard({required this.controller, super.key});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<ScannerResult?>(
      valueListenable: controller.resultNotifier,
      builder: (context, result, child) {
        if (result == null || result.status == ScanStatus.idle) {
          // When idle, show an empty placeholder to keep layout stable.
          return const SizedBox.shrink();
        }
        // Card styling based on design tokens from DESIGN.md
        const Color background = Color(0xFFFFFFFF); // Surface
        final BorderRadius radius = BorderRadius.circular(8);
        const EdgeInsets padding = EdgeInsets.all(12);

        Widget content;
        if (result.status == ScanStatus.success) {
          final time = result.time!;
          final String timeStr =
              '${time.hour.toString().padLeft(2, '0')}:${time.minute.toString().padLeft(2, '0')}';
          content = Text(
            '${result.name} – $timeStr',
            style: const TextStyle(
              color: Color(0xFF16A34A), // Success green
              fontSize: 16,
            ),
          );
        } else if (result.status == ScanStatus.error) {
          content = Text(
            result.errorMessage ?? 'Error',
            style: const TextStyle(
              color: Color(0xFFDC2626), // Danger red
              fontSize: 16,
            ),
          );
        } else {
          // Processing state – optional spinner.
          content = const Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              SizedBox(
                width: 16,
                height: 16,
                child: CircularProgressIndicator(strokeWidth: 2),
              ),
              SizedBox(width: 8),
              Text('Memproses...', style: TextStyle(color: Color(0xFF2563EB))),
            ],
          );
        }

        return Align(
          alignment: Alignment.bottomCenter,
          child: Container(
            margin: const EdgeInsets.all(16),
            padding: padding,
            decoration: BoxDecoration(
              color: background,
              borderRadius: radius,
              border: Border.all(color: const Color(0xFFE2E8F0)), // Border token
            ),
            child: content,
          ),
        );
      },
    );
  }
}
