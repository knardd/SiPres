import 'package:dio/dio.dart';
import 'package:sipres_gate_kiosk/core/config/config.dart';
import 'package:sipres_gate_kiosk/core/network/device_token_interceptor.dart';

class ApiClient {
  final Dio dio;

  ApiClient(Config config)
      : dio = Dio(BaseOptions(
          baseUrl: config.baseUrl,
          connectTimeout: const Duration(seconds: 5),
          receiveTimeout: const Duration(seconds: 3),
          headers: {'Content-Type': 'application/json'},
        )) {
    dio.interceptors.add(DeviceTokenInterceptor(config));
  }
}
