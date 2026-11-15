import 'package:flutter/material.dart';
import 'package:sipres_gate_kiosk/features/scanner/controllers/scanner_controller.dart';
import 'package:sipres_gate_kiosk/features/scanner/widgets/result_state.dart';

class OverlayWidget extends StatelessWidget {
  final ScannerController controller;
  const OverlayWidget({required this.controller, super.key});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<ScannerResult?>(
      valueListenable: controller.resultNotifier,
      builder: (context, result, child) {
        Color borderColor;
        switch (result?.status) {
          case ScanStatus.success:
            borderColor = const Color(0xFF16A34A); // green
            break;
          case ScanStatus.error:
            borderColor = const Color(0xFFDC2626); // red
            break;
          default:
            borderColor = Colors.white70;
        }
        return Stack(
          children: [
            // Dark semi‑transparent overlay
            Container(color: Colors.black45),
            // Centered square frame
            Center(
              child: Container(
                width: 260,
                height: 260,
                decoration: BoxDecoration(
                  border: Border.all(color: borderColor, width: 4),
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            ),
            // Top‑left live clock/date
            Positioned(
              top: 8,
              left: 8,
              child: Text(
                _formatDateTime(DateTime.now()),
                style: const TextStyle(color: Colors.white70, fontSize: 12),
              ),
            ),
          ],
        );
      },
    );
  }

  String _formatDateTime(DateTime now) {
    // Simple HH:mm – DD/MM/yyyy
    final time = "${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}";
    final date = "${now.day.toString().padLeft(2, '0')}/${now.month.toString().padLeft(2, '0')}/${now.year}";
    return "$time | $date";
  }
}
