import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:sipres_gate_kiosk/core/config/config.dart';
import 'package:sipres_gate_kiosk/core/network/api_client.dart';
import 'package:sipres_gate_kiosk/core/services/device_info_service.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:sipres_gate_kiosk/features/scanner/controllers/scanner_controller.dart';
import 'package:sipres_gate_kiosk/features/scanner/widgets/overlay_widget.dart';
import 'package:sipres_gate_kiosk/features/scanner/widgets/result_card.dart';

import 'package:sipres_gate_kiosk/features/settings/views/settings_dialog.dart';

class ScannerView extends StatefulWidget {
  const ScannerView({super.key});

  @override
  State<ScannerView> createState() => _ScannerViewState();
}

class _ScannerViewState extends State<ScannerView> {
  ScannerController? _controller;
  int _logoTapCount = 0;

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    final prefs = await SharedPreferences.getInstance();
    final config = Config(prefs);
    final deviceInfo = DeviceInfoService(config);
    await deviceInfo.initDeviceId();
    final api = ApiClient(config);
    _controller = ScannerController(config: config, api: api);
    setState(() {});
  }

  void _handleLogoTap() {
    _logoTapCount++;
    if (_logoTapCount >= 5) {
      _logoTapCount = 0;
      showDialog(
        context: context,
        builder: (_) => const SettingsDialog(),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_controller == null) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    return Scaffold(
      body: Stack(
        children: [
          MobileScanner(
            onDetect: _controller!.onBarcodeDetected,
          ),
          OverlayWidget(controller: _controller!),
          Positioned(
            top: 8,
            right: 8,
            child: GestureDetector(
              onTap: _handleLogoTap,
              child: const Icon(Icons.school, size: 32, color: Colors.white),
            ),
          ),
          Align(
            alignment: Alignment.bottomCenter,
            child: ResultCard(controller: _controller!),
          ),
        ],
      ),
    );
  }
}
