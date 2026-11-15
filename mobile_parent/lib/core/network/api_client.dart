import 'package:dio/dio.dart';
import 'package:mobile_parent/core/config/app_config.dart';

class ApiClient {
  static final Dio _dio = Dio()
    ..options.baseUrl = ''
    ..interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        // Set base URL from config
        final baseUrl = await AppConfig.getBaseUrl();
        options.baseUrl = baseUrl;
        // Add token header if present
        final token = await AppConfig.getParentToken();
        if (token != null) {
          options.headers['X-Parent-Token'] = token;
        }
        return handler.next(options);
      },
    ));

  static Dio get dio => _dio;
}
