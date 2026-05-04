import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';

import { UsageTrackerService, UsageRecord } from '../../core/services/usage-tracker.service';
import { TIERS } from '../../core/config/tiers.config';
import { IconComponent } from '../../shared/icon/icon.component';

// Mocked admin view backed by localStorage. In a real deployment this would
// hit a backend API; the component contract is identical so swapping the
// service implementation is enough to switch.
@Component({
  selector: 'app-admin',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    NzCardModule,
    NzTableModule,
    NzTagModule,
    NzButtonModule,
    NzEmptyModule,
    NzModalModule,
    IconComponent,
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent {
  private readonly tracker = inject(UsageTrackerService);
  private readonly modal = inject(NzModalService);
  private readonly message = inject(NzMessageService);

  protected readonly records = this.tracker.records;

  // Tier metadata lookup so the table can show tier color + name without
  // duplicating that data in the records themselves.
  protected readonly tierMap = computed(() => {
    const map: Record<string, (typeof TIERS)[number]> = {};
    for (const t of TIERS) map[t.id] = t;
    return map;
  });

  // Aggregate counts for the small stats row at the top of the page.
  protected readonly stats = computed(() => {
    const all = this.records();
    const counts: Record<string, number> = { TIER_1: 0, TIER_2: 0, TIER_3: 0 };
    for (const r of all) counts[r.tier] = (counts[r.tier] ?? 0) + 1;
    return { total: all.length, counts };
  });

  protected onClearAll() {
    this.modal.confirm({
      nzTitle: 'Clear all usage records?',
      nzContent: 'This will delete every locally stored assessment. This cannot be undone.',
      nzOkText: 'Clear all',
      nzOkDanger: true,
      nzOnOk: () => {
        this.tracker.clear();
        this.message.success('Usage history cleared');
      },
    });
  }

  protected formatDate(iso: string): string {
    return new Date(iso).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  protected trackById(_: number, r: UsageRecord) {
    return r.id;
  }
}
