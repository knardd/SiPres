import 'package:dio/dio.dart';
import 'package:sipres_gate_kiosk/core/config/config.dart';

class DeviceTokenInterceptor extends Interceptor {
  final Config config;

  DeviceTokenInterceptor(this.config);

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) async {
    final deviceId = config.androidId;
    if (deviceId != null) {
      options.headers['X-Device-Token'] = deviceId;
    }
    super.onRequest(options, handler);
  }
}
