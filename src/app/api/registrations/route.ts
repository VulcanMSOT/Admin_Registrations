import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getDbPool } from '@/lib/db';
import { Registration } from '@/lib/types';
import { annotateDuplicates } from '@/lib/utils';

// Fallback seed data if running in a fresh test environment before database migration
const FALLBACK_SEED: Registration[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    reference_id: 'VLC-2026-F91A',
    name: 'Aarav Sharma',
    class_year: '2029',
    domains: ['web_dev', 'dsa'],
    reason: 'I have been building full-stack web applications with Next.js and Go for the past year. I want to build robust production tools for Vulcan and lead our hackathon technical infrastructure.',
    status: 'shortlisted',
    admin_notes: 'Solid portfolio, strong GitHub repos. Invited for technical interview.',
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    reference_id: 'VLC-2026-B44K',
    name: 'Ishaan Verma',
    class_year: '2030',
    domains: ['web_dev'],
    reason: 'Passionate about UI/UX and 3D web graphics with Three.js. I have experimented with GLSL shaders and want to design the most interactive club experiences ever seen on campus.',
    status: 'new',
    admin_notes: null,
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    reference_id: 'VLC-2026-M82C',
    name: 'Ananya Iyer',
    class_year: '2029',
    domains: ['dsa'],
    reason: 'Competed in several Codeforces Div 2 rounds with 1600+ rating. I want to mentor incoming students in dynamic programming, graphs, and algorithmic problem-solving.',
    status: 'accepted',
    admin_notes: 'Top candidate for DSA mentor role. Confirmed slot.',
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    reference_id: 'VLC-2026-K10X',
    name: 'Rohan Kulkarni',
    class_year: '2030',
    domains: ['pr'],
    reason: 'Experienced in managing college-wide marketing campaigns, social media branding, and sponsor outreach. Led corporate sponsorships for my previous robotics team.',
    status: 'new',
    admin_notes: null,
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    reference_id: 'VLC-2026-W33L',
    name: 'Tanvi Patel',
    class_year: '2029',
    domains: ['web_dev', 'pr'],
    reason: 'I bridge the gap between design engineering and communications. I write technical blogs, manage documentation, and build clean React dashboards.',
    status: 'shortlisted',
    admin_notes: 'Great communication and frontend skills. Good fit for cross-functional initiatives.',
    created_at: new Date(Date.now() - 18 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 18 * 3600000).toISOString(),
  },
  {
    id: '66666666-6666-6666-6666-666666666666',
    reference_id: 'VLC-2026-Z77Q',
    name: 'Aarav Sharma', // Deliberate duplicate to verify duplicate detection!
    class_year: '2029',
    domains: ['web_dev'],
    reason: 'Resubmitting because I wanted to emphasize my recent backend project and CI/CD pipelines which were not included in my first submission.',
    status: 'new',
    admin_notes: 'Duplicate submission flagged — check earlier entry VLC-2026-F91A.',
    created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: '77777777-7777-7777-7777-777777777777',
    reference_id: 'VLC-2026-P09N',
    name: 'Devika Nair',
    class_year: '2030',
    domains: ['dsa', 'web_dev'],
    reason: 'Looking forward to contributing to open-source software, participating in overnight hackathons, and collaborating with seniors on real-world engineering challenges.',
    status: 'new',
    admin_notes: null,
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: '88888888-8888-8888-8888-888888888888',
    reference_id: 'VLC-2026-E55T',
    name: 'Siddharth Roy',
    class_year: '2030',
    domains: ['pr'],
    reason: 'Interested in event management and organizing workshops. Excited to learn how Vulcan hosts large-scale tech gatherings.',
    status: 'rejected',
    admin_notes: 'Low detail on motivation statement; encouraged to re-apply for volunteer crew.',
    created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: '99999999-9999-9999-9999-999999999999',
    reference_id: 'VLC-2026-Y88U',
    name: 'Meera Nambiar',
    class_year: '2029',
    domains: ['web_dev', 'dsa', 'pr'],
    reason: 'Full-stack developer with experience in organizing college tech fests. Eager to take on cross-domain responsibilities and mentor junior peers.',
    status: 'accepted',
    admin_notes: 'Exceptional polymath profile. Accepted into Core leadership pipeline.',
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
];

export async function GET() {
  try {
    // 1. Direct PostgreSQL Pool Query (fastest, bypassing RLS overhead for admin API)
    const pool = getDbPool();
    if (pool) {
      try {
        const result = await pool.query(
          'SELECT * FROM public.enrollment_registrations ORDER BY created_at DESC;'
        );
        if (result.rows && result.rows.length > 0) {
          return NextResponse.json({
            registrations: annotateDuplicates(result.rows as Registration[]),
            source: 'database_direct',
          });
        }
      } catch (poolErr) {
        console.warn('[Direct DB Pool Warning, falling back to Supabase client]', poolErr);
      }
    }

    // 2. Fallback to Supabase Client
    const adminClient = createAdminClient();
    const supabase = adminClient || (await createClient());

    const { data, error } = await supabase
      .from('enrollment_registrations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return NextResponse.json({
        registrations: annotateDuplicates(FALLBACK_SEED),
        source: 'seed_fallback',
      });
    }

    return NextResponse.json({
      registrations: annotateDuplicates(data as Registration[]),
      source: 'database',
    });
  } catch (err) {
    console.error('[Registrations GET Error]', err);
    return NextResponse.json({
      registrations: annotateDuplicates(FALLBACK_SEED),
      source: 'error_fallback',
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, class_year, domains, reason, admin_notes, status } = body;

    if (!name || !class_year || !domains || !reason) {
      return NextResponse.json({ error: 'Missing required registration fields' }, { status: 400 });
    }

    const adminClient = createAdminClient();
    const supabase = adminClient || (await createClient());

    const reference_id = `VLC-2026-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const { data, error } = await supabase
      .from('enrollment_registrations')
      .insert([
        {
          name: name.trim(),
          class_year,
          domains,
          reason: reason.trim(),
          reference_id,
          status: status || 'new',
          admin_notes: admin_notes || null,
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, registration: data });
  } catch (err: unknown) {
    console.error('[Registrations POST Error]', err);
    return NextResponse.json({ error: 'Failed to record registration' }, { status: 500 });
  }
}

