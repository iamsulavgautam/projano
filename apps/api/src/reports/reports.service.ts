import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { access, readFile } from 'fs/promises';
import { join } from 'path';
import { format } from 'util';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly projectsService: ProjectsService,
  ) {}

  async generateProjectReportPdf(projectId: string): Promise<Buffer> {
    const [summary, milestones, payments] = await Promise.all([
      this.projectsService.getSummary(projectId),
      this.prisma.milestone.findMany({
        where: { projectId },
        orderBy: [{ sortOrder: 'asc' }],
      }),
      this.prisma.payment.findMany({
        where: { projectId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const html = await this.renderTemplate({
      project: summary,
      client: summary.client,
      financials: summary.financials,
      timeTracking: summary.timeTracking,
      milestones,
      payments,
      currency: summary.currency,
      generatedAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    });

    return this.renderPdf(html);
  }

  private async resolveTemplatePath(): Promise<string> {
    const candidates = [
      join(__dirname, 'templates', 'project-report.html'),
      join(process.cwd(), 'dist', 'reports', 'templates', 'project-report.html'),
      join(process.cwd(), 'src', 'reports', 'templates', 'project-report.html'),
    ];
    for (const path of candidates) {
      try {
        await access(path);
        return path;
      } catch {
        // try next
      }
    }
    throw new NotFoundException('Report template not found');
  }

  private async renderTemplate(data: Record<string, unknown>): Promise<string> {
    const templatePath = await this.resolveTemplatePath();
    let html = await readFile(templatePath, 'utf-8');

    // Simple token replacement — no heavy templating dependency.
    const fmt = (n: number) =>
      new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(n);

    const fmtDate = (d: Date | null | undefined) =>
      d ? new Date(d).toLocaleDateString('en-US') : '—';

    const lower = (s: string) => (s ?? '').toLowerCase().replace(/_/g, '-');

    const f = data.financials as Record<string, number>;
    const budgetTotal = Number(
      (data.project as Record<string, unknown>).budgetTotal ?? f.budgetTotal ?? 0,
    );
    const t = data.timeTracking as Record<string, number>;
    const p = data.project as Record<string, unknown>;
    const c = data.client as Record<string, string | null>;

    html = html
      .replace(/{{project\.name}}/g, String(p.name))
      .replace(/{{project\.status}}/g, String(p.status))
      .replace(/{{client\.name}}/g, String(c.name))
      .replace(/{{#if client\.company}}([\s\S]*?){{\/if}}/g, c.company ? `· ${String(c.company)}` : '')
      .replace(/{{client\.company}}/g, String(c.company ?? ''))
      .replace(/{{currency}}/g, String(data.currency))
      .replace(/{{generatedAt}}/g, String(data.generatedAt))
      .replace(/{{formatCurrency financials\.budgetTotal}}/g, fmt(budgetTotal))
      .replace(/{{formatCurrency financials\.totalPaid}}/g, fmt(f.totalPaid))
      .replace(/{{financials\.percentPaid}}/g, String(f.percentPaid))
      .replace(/{{formatCurrency financials\.totalPending}}/g, fmt(f.totalPending))
      .replace(/{{formatCurrency financials\.remaining}}/g, fmt(f.remaining))
      .replace(/{{timeTracking\.budgetedHours}}/g, String(t.budgetedHours))
      .replace(/{{formatHours timeTracking\.actualHours}}/g, t.actualHours.toFixed(2))
      .replace(/{{timeTracking\.percentUsed}}/g, String(t.percentUsed))
      .replace(/{{min timeTracking\.percentUsed 100}}/g, String(Math.min(t.percentUsed, 100)));

    // Render milestones table rows
    const milestones = data.milestones as Array<Record<string, unknown>>;
    const milestonesHtml = milestones
      .map(
        (m) => `<tr>
          <td>${String(m.title)}</td>
          <td><span class="badge badge-${lower(String(m.status))}">${String(m.status)}</span></td>
          <td>${fmtDate(m.dueDate as Date)}</td>
          <td>${m.allocatedAmount ? `${String(data.currency)} ${fmt(Number(m.allocatedAmount))}` : '—'}</td>
        </tr>`,
      )
      .join('');

    html = html
      .replace(/{{#if milestones\.length}}([\s\S]*?){{\/if}}/g, milestones.length ? '$1' : '')
      .replace(/{{milestones\.length}}/g, String(milestones.length))
      .replace(/{{#each milestones}}[\s\S]*?{{\/each}}/g, milestonesHtml);

    // Render payments table rows
    const payments = data.payments as Array<Record<string, unknown>>;
    const paymentsHtml = payments
      .map(
        (p) => `<tr>
          <td>${String(p.description ?? 'Payment')}</td>
          <td>${String(data.currency)} ${fmt(Number(p.amount))}</td>
          <td><span class="badge badge-${lower(String(p.status))}">${String(p.status)}</span></td>
          <td>${fmtDate(p.dueDate as Date)}</td>
          <td>${fmtDate(p.receivedAt as Date)}</td>
        </tr>`,
      )
      .join('');

    html = html
      .replace(/{{#if payments\.length}}([\s\S]*?){{\/if}}/g, payments.length ? '$1' : '')
      .replace(/{{payments\.length}}/g, String(payments.length))
      .replace(/{{#each payments}}[\s\S]*?{{\/each}}/g, paymentsHtml);

    return html;
  }

  private async renderPdf(html: string): Promise<Buffer> {
    const puppeteer = await import('puppeteer-core');

    const executablePath =
      process.env.CHROMIUM_EXECUTABLE_PATH ??
      process.env.PUPPETEER_EXECUTABLE_PATH ??
      '/usr/bin/chromium-browser';

    this.logger.log(`Launching Chromium at ${executablePath}`);

    const browser = await puppeteer.default.launch({
      executablePath,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
      headless: true,
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
      });
      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
