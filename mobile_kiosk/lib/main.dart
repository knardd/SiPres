import 'package:flutter/material.dart';
import 'package:sipres_gate_kiosk/features/scanner/views/scanner_view.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const SiPresKioskApp());
}

class SiPresKioskApp extends StatelessWidget {
  const SiPresKioskApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'SiPres',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.light(),
      home: const ScannerView(),
    );
  }
}
