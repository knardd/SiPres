enum ScanStatus { idle, processing, success, error }

class ScannerResult {
  final ScanStatus status;
  final String? name;
  final DateTime? time;
  final String? errorMessage;

  const ScannerResult.idle()
      : status = ScanStatus.idle,
        name = null,
        time = null,
        errorMessage = null;

  const ScannerResult.processing()
      : status = ScanStatus.processing,
        name = null,
        time = null,
        errorMessage = null;

  const ScannerResult.success({required this.name, required this.time})
      : status = ScanStatus.success,
        errorMessage = null;

  const ScannerResult.error(this.errorMessage)
      : status = ScanStatus.error,
        name = null,
        time = null;

  bool get isProcessing => status == ScanStatus.processing;
}
