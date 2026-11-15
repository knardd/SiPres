import 'package:flutter/foundation.dart';
import 'package:sipres_gate_kiosk/core/config/config.dart';
import 'package:sipres_gate_kiosk/core/network/api_client.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:dio/dio.dart';
import 'package:audioplayers/audioplayers.dart';
import 'package:fluttertoast/fluttertoast.dart';
import 'package:wakelock_plus/wakelock_plus.dart';
import 'package:sipres_gate_kiosk/features/scanner/widgets/result_state.dart';

class ScannerController {
  final Config config;
  final ApiClient api;
  final AudioPlayer _player = AudioPlayer();

  // Expose result via ValueNotifier for UI listening
  final ValueNotifier<ScannerResult?> resultNotifier = ValueNotifier(null);

  // Legacy getter (kept for compatibility)
  ScannerResult? get currentResult => resultNotifier.value;

  ScannerController({required this.config, required this.api});

  /// Called by MobileScanner when a QR code is detected.
  Future<void> onBarcodeDetected(BarcodeCapture capture) async {
    if (capture.barcodes.isEmpty) return;
    final barcode = capture.barcodes.first;
    final nis = barcode.rawValue;
    if (nis == null) return;

    // Prevent duplicate processing.
    if (resultNotifier.value?.isProcessing == true) return;
    _setProcessing();

    try {
      final response = await api.dio.post('/gate/scan', data: {'nis': nis});
      final data = response.data;
      final name = data['student']?['full_name'] ?? 'Tidak Diketahui';
      final time = DateTime.parse(data['scan_time']).toLocal();
      _setSuccess(name, time);
    } on DioException catch (e) {
      final msg = e.response?.data['message'] ?? e.message;
      _setError(msg ?? 'Gagal menghubungi server');
    } catch (_) {
      _setError('Kesalahan tidak diketahui');
    }
  }

  void _setProcessing() {
    resultNotifier.value = const ScannerResult.processing();
    WakelockPlus.enable();
  }

  Future<void> _setSuccess(String name, DateTime time) async {
    await _player.play(AssetSource('audio/beep_success.mp3'));
    resultNotifier.value = ScannerResult.success(name: name, time: time);
    Fluttertoast.showToast(msg: 'Berhasil scan $name');
    Future.delayed(const Duration(milliseconds: 1500), () {
      resultNotifier.value = const ScannerResult.idle();
      WakelockPlus.disable();
    });
  }

  Future<void> _setError(String message) async {
    await _player.play(AssetSource('audio/buzzer_error.mp3'));
    resultNotifier.value = ScannerResult.error(message);
    Fluttertoast.showToast(msg: message);
    Future.delayed(const Duration(milliseconds: 1500), () {
      resultNotifier.value = const ScannerResult.idle();
      WakelockPlus.disable();
    });
  }
}
