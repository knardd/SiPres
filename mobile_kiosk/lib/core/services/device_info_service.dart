import 'package:device_info_plus/device_info_plus.dart';
import 'package:sipres_gate_kiosk/core/config/config.dart';

class DeviceInfoService {
  final Config config;

  DeviceInfoService(this.config);

  /// Retrieves the Android ID (or a fallback identifier) and stores it in SharedPreferences.
  Future<String> initDeviceId() async {
    // If already stored, return it.
    final existing = config.androidId;
    if (existing != null && existing.isNotEmpty) return existing;

    final DeviceInfoPlugin plugin = DeviceInfoPlugin();
    final androidInfo = await plugin.androidInfo;
    final id = androidInfo.id.isNotEmpty ? androidInfo.id : 'unknown-device';
    await config.setAndroidId(id);
    return id;
  }
}
