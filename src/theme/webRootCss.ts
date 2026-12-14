import { colors } from '@/theme/tokens'

interface PaintedDocument {
  documentElement: { style: { backgroundColor: string } }
  body: { style: { backgroundColor: string } }
}

// On web nothing paints the page behind the app, so light text lands on white. Native has no such page.
export function applyWebRootBackground(doc: PaintedDocument): void {
  doc.documentElement.style.backgroundColor = colors.noche
  doc.body.style.backgroundColor = colors.noche
}
