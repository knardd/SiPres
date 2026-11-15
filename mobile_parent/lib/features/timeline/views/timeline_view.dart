import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:mobile_parent/features/timeline/controllers/timeline_controller.dart';
import 'package:mobile_parent/features/timeline/widgets/day_tile.dart';
import 'package:intl/intl.dart';

class TimelineView extends StatelessWidget {
  const TimelineView({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final controller = Provider.of<TimelineController>(context);
    return Scaffold(
      appBar: AppBar(
        title: const Text('Timeline Kehadiran'),
        actions: [
          IconButton(
            icon: const Icon(Icons.calendar_month),
            onPressed: () async {
              final DateTime? picked = await showMonthPicker(context, controller.selectedMonth);
              if (picked != null) {
                await controller.loadMonth(picked);
              }
            },
          ),
        ],
      ),
      body: _buildBody(controller),
    );
  }

  Widget _buildBody(TimelineController controller) {
    if (controller.isLoading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (controller.error != null) {
      return Center(child: Text(controller.error!));
    }
    return ListView.builder(
      itemCount: controller.days.length,
      itemBuilder: (context, index) {
        final day = controller.days[index];
        return DayTile(day);
      },
    );
  }

  Future<DateTime?> showMonthPicker(BuildContext context, DateTime initialDate) async {
    // Use showDatePicker but limit to month selection
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: initialDate,
      firstDate: DateTime(2020),
      lastDate: DateTime(2100),
      initialDatePickerMode: DatePickerMode.year,
    );
    if (picked != null) {
      return DateTime(picked.year, picked.month);
    }
    return null;
  }
}
