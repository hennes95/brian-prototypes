// Flutter: the ink-dot surface as a CustomPainter. Port of motion:engine (same seed, same draw order).
class InkCell { const InkCell(this.x, this.y, this.u); final double x, y, u; }
class InkDotsPainter extends CustomPainter {
  InkDotsPainter({required this.cells, required this.density, required this.opacity, required this.radius});
  final List<InkCell> cells;            // cells(variant, w, h, dotGap, seed)
  final double density, opacity, radius;
  static const soft = 0.04;
  @override
  void paint(Canvas c, Size s) {
    if (opacity <= 0) return;
    c.drawRect(Offset.zero & s, Paint()..color = Colors.white.withOpacity(opacity));
    for (final d in cells) {
      final a = ((density - d.u) / soft).clamp(0.0, 1.0);
      if (a <= 0) continue;
      c.drawCircle(Offset(d.x, d.y), radius, Paint()..color = const Color(0xFF3A3A3A).withOpacity(a * opacity));
    }
  }
  @override
  bool shouldRepaint(InkDotsPainter o) => o.density != density || o.opacity != opacity;
}
// Drive density from the upload progress (known) or a repeating controller (unknown); crossfade the real file over the snap time.
