import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:sipres_gate_kiosk/main.dart';

void main() {
  testWidgets('SiPresKioskApp smoke test', (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues({});
    await tester.pumpWidget(const SiPresKioskApp());
    expect(find.byType(SiPresKioskApp), findsOneWidget);
  });
}
