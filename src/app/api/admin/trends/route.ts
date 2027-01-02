import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function inferCategory(title: string, breakdown: string[]): string {
  const hay = [title, ...breakdown].join(' ').toLowerCase();
  if (
    /(football|nba|nfl|cricket|soccer|vs |bowl|match|league|celtics|spurs|lakers|76ers|bucks|playoff|ipl|fifa|stadium|score)/.test(
      hay
    )
  ) {
    return 'Sports';
  }
  if (/(ai |chatgpt|claude|gemini|openai|software|app |tech |apple|google|microsoft|nvidia|crypto|bitcoin)/.test(hay)) {
    return 'Tech';
  }
  if (/(payroll|tax|social security|stock|bank|market|costco|walmart|yojana|budget|price|finance|gdp|inflation)/.test(hay)) {
    return 'Finance';
  }
  if (/(movie|actor|actress|netflix|show|cbs|season|release|murderer|dassey|ricci|vantur|salman|music|album|trailer|celebrity)/.test(hay)) {
    return 'Entertainment';
  }
  if (/(iran|war|bomb|moab|crash|explosion|attack|news|israel|dubai|uae|election|president|flight|airport|vandalized)/.test(hay)) {
    return 'World News';
  }
  return 'General';
}

const importSchema = z.object({
  region: z.enum(['US', 'IN']),
  snapshotDate: z.string().trim().min(4).max(20).optional(),
  replaceRegion: z.boolean().optional(),
  csvText: z.string().trim().min(10, 'CSV content is empty.'),
  maxItems: z.number().int().min(1).max(100).optional(),
});

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const trends = await prisma.trendItem.findMany({
    orderBy: [{ snapshotDate: 'desc' }, { region: 'asc' }, { featured: 'desc' }, { createdAt: 'asc' }],
    take: 200,
  });
  return NextResponse.json({ success: true, data: trends });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = importSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid import payload.' },
        { status: 400 }
      );
    }

    const { region, replaceRegion = true, csvText, maxItems = 25 } = parsed.data;
    const snapshotDate = parsed.data.snapshotDate || new Date().toISOString().slice(0, 10);

    const lines = csvText
      .replace(/^\uFEFF/, '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      return NextResponse.json(
        { success: false, message: 'CSV must include a header row and at least one trend row.' },
        { status: 400 }
      );
    }

    const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const idxTitle = header.findIndex((h) => h.includes('trend'));
    const idxVol = header.findIndex((h) => h.includes('volume'));
    const idxStart = header.findIndex((h) => h.includes('start'));
    const idxBreakdown = header.findIndex((h) => h.includes('breakdown'));

    if (idxTitle === -1) {
      return NextResponse.json(
        { success: false, message: 'Could not find a "Trends" column in the CSV header.' },
        { status: 400 }
      );
    }

    const rows = lines.slice(1, maxItems + 1).map((line, i) => {
      const cols = parseCsvLine(line);
      const title = (cols[idxTitle] || '').trim();
      const searchVolume = idxVol >= 0 ? (cols[idxVol] || '').trim() : '';
      const startedAt =
        idxStart >= 0 ? (cols[idxStart] || '').replace(/^"+|"+$/g, '').trim() || null : null;
      const breakdownRaw = idxBreakdown >= 0 ? cols[idxBreakdown] || '' : '';
      const breakdown = breakdownRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6);

      return {
        region,
        title,
        searchVolume,
        category: inferCategory(title, breakdown),
        startedAt,
        growth: searchVolume ? '↑ Trending' : null,
        breakdown,
        snapshotDate,
        featured: i < 5,
      };
    }).filter((r) => r.title.length > 0);

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No valid trend rows were parsed from this CSV.' },
        { status: 400 }
      );
    }

    if (replaceRegion) {
      await prisma.trendItem.deleteMany({ where: { region, snapshotDate } });
    }

    await prisma.trendItem.createMany({ data: rows });
    const latest = await prisma.trendItem.findMany({
      orderBy: [{ snapshotDate: 'desc' }, { region: 'asc' }, { featured: 'desc' }, { createdAt: 'asc' }],
      take: 200,
    });

    return NextResponse.json({
      success: true,
      message: `Imported ${rows.length} ${region} trends for ${snapshotDate}.`,
      data: latest,
    });
  } catch (err) {
    console.error('POST /api/admin/trends error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to import trends CSV.' },
      { status: 500 }
    );
  }
}
