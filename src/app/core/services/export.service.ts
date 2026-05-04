import { inject, Injectable } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Assessment, AssessmentResult } from '../models/assessment.model';

// Handles three export pathways:
//   1. Print-to-PDF — uses the browser's print dialog plus our @media print
//      stylesheet. Zero dependencies, looks polished, lets the user choose
//      "Save as PDF" or a real printer.
//   2. Download JSON — raw machine-readable record for back-office tooling.
//   3. Share link — base64-encodes the assessment into a URL hash so a
//      colleague can open the same result without a backend.
@Injectable({ providedIn: 'root' })
export class ExportService {
  private readonly message = inject(NzMessageService);

  /** Triggers the browser's print dialog. The print stylesheet handles layout. */
  printSummary() {
    if (typeof window === 'undefined') return;
    window.print();
  }

  /** Save the assessment + result as a JSON file. */
  downloadJson(assessment: Assessment, result: AssessmentResult) {
    if (typeof window === 'undefined') return;
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      assessment,
      result,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const safeName = (assessment.context.projectName || 'assessment')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    this.triggerDownload(url, `${safeName || 'assessment'}-tier-${result.tier.toLowerCase()}.json`);
    URL.revokeObjectURL(url);
  }

  /**
   * Build a shareable URL that round-trips the assessment via the hash
   * fragment. The hash is never sent to a server, which is exactly the
   * privacy guarantee enterprise teams need.
   */
  buildShareUrl(assessment: Assessment): string {
    if (typeof window === 'undefined') return '';
    const json = JSON.stringify(assessment);
    // Base64 + URI-safe transformation: + -> -, / -> _, drop padding.
    const encoded = this.toBase64Url(json);
    const { origin, pathname } = window.location;
    return `${origin}${pathname}#a=${encoded}`;
  }

  /** Copy a text string to the clipboard with a friendly toast on success. */
  async copyToClipboard(text: string, successMessage = 'Copied to clipboard') {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      this.message.warning('Clipboard API not available — copy the URL manually.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      this.message.success(successMessage);
    } catch {
      this.message.error('Could not copy. Try again or copy manually.');
    }
  }

  /** Decode a hash-encoded assessment back into an Assessment object, or null. */
  decodeShareHash(hash: string): Assessment | null {
    const match = hash.match(/(?:^#?|&)a=([^&]+)/);
    if (!match) return null;
    try {
      const json = this.fromBase64Url(match[1]);
      return JSON.parse(json) as Assessment;
    } catch {
      return null;
    }
  }

  // ==========================================================================
  // Private helpers
  // ==========================================================================

  private triggerDownload(url: string, filename: string) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  private toBase64Url(input: string): string {
    const utf8 = new TextEncoder().encode(input);
    let binary = '';
    for (const byte of utf8) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  private fromBase64Url(input: string): string {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/');
    const padding = padded.length % 4 ? 4 - (padded.length % 4) : 0;
    const binary = atob(padded + '='.repeat(padding));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
}
