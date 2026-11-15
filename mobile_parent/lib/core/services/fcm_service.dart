import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:mobile_parent/core/network/api_client.dart';
import 'package:dio/dio.dart';

import 'package:flutter/material.dart';

class FcmService {
  static final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  static final FlutterLocalNotificationsPlugin _localNotifications = FlutterLocalNotificationsPlugin();

  static Future<void> initialize() async {
    // Request permissions (iOS)
    await _messaging.requestPermission();

    // Initialize local notifications (Android & iOS)
    const AndroidInitializationSettings androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
    const DarwinInitializationSettings iosInit = DarwinInitializationSettings();
    const InitializationSettings initSettings = InitializationSettings(android: androidInit, iOS: iosInit);
    await _localNotifications.initialize(initSettings, onDidReceiveNotificationResponse: _onDidReceiveNotificationResponse);

    // Handle foreground messages
    FirebaseMessaging.onMessage.listen(_handleForegroundMessage);
    // Handle background/tap messages
    FirebaseMessaging.onMessageOpenedApp.listen(_handleMessageOpenedApp);
  }

  static Future<void> registerDeviceToken(String parentToken) async {
    try {
      // Ensure FCM is initialized
      await initialize();
      final String? fcmToken = await _messaging.getToken();
      if (fcmToken != null) {
        await ApiClient.dio.post('/parent/fcm-token',
            data: {'fcmToken': fcmToken},
            options: Options(headers: {'X-Parent-Token': parentToken}));
      }
    } catch (e) {
      debugPrint('Failed to register FCM token: $e');
    }
  }

  static Future<void> _handleForegroundMessage(RemoteMessage message) async {
    final notification = message.notification;
    if (notification != null) {
      const AndroidNotificationDetails androidDetails = AndroidNotificationDetails(
        'parent_channel',
        'Parent Notifications',
        importance: Importance.max,
        priority: Priority.high,
      );
      const NotificationDetails platformDetails = NotificationDetails(android: androidDetails);
      await _localNotifications.show(
        notification.hashCode,
        notification.title,
        notification.body,
        platformDetails,
      );
    }
  }

  static Future<void> _handleMessageOpenedApp(RemoteMessage message) async {
    // Optional: navigate to a specific screen based on payload
  }

  static Future<void> _onDidReceiveNotificationResponse(NotificationResponse response) async {
    await _onSelectNotification(response.payload);
  }

  static Future<void> _onSelectNotification(String? payload) async {
    // Implement navigation or other handling based on payload if needed
  }
}
