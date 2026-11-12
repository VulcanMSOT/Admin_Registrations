-- ==============================================================================
-- Seed Data for Vulcan Club Enrollment 2026
-- ==============================================================================

-- 1. Initial Admin Allowlist
INSERT INTO public.admins (email, role, added_by) VALUES
    ('admin@vulcanmsot.com', 'superadmin', 'initial_seed'),
    ('lead@vulcanmsot.com', 'admin', 'initial_seed'),
    ('core@vulcanmsot.com', 'reviewer', 'initial_seed')
ON CONFLICT (email) DO NOTHING;

-- 2. Sample Registrations
INSERT INTO public.enrollment_registrations (reference_id, name, class_year, domains, reason, status, admin_notes, created_at) VALUES
(
    'VLC-2026-F91A',
    'Aarav Sharma',
    '2029',
    ARRAY['web_dev', 'dsa'],
    'I have been building full-stack web applications with Next.js and Go for the past year. I want to build robust production tools for Vulcan and lead our hackathon technical infrastructure.',
    'shortlisted',
    'Solid portfolio, strong GitHub repos. Invited for technical interview.',
    NOW() - INTERVAL '3 days 4 hours'
),
(
    'VLC-2026-B44K',
    'Ishaan Verma',
    '2030',
    ARRAY['web_dev'],
    'Passionate about UI/UX and 3D web graphics with Three.js. I have experimented with GLSL shaders and want to design the most interactive club experiences ever seen on campus.',
    'new',
    NULL,
    NOW() - INTERVAL '2 days 1 hour'
),
(
    'VLC-2026-M82C',
    'Ananya Iyer',
    '2029',
    ARRAY['dsa'],
    'Competed in several Codeforces Div 2 rounds with 1600+ rating. I want to mentor incoming students in dynamic programming, graphs, and algorithmic problem-solving.',
    'accepted',
    'Top candidate for DSA mentor role. Confirmed slot.',
    NOW() - INTERVAL '5 days 8 hours'
),
(
    'VLC-2026-K10X',
    'Rohan Kulkarni',
    '2030',
    ARRAY['pr'],
    'Experienced in managing college-wide marketing campaigns, social media branding, and sponsor outreach. Led corporate sponsorships for my previous robotics team.',
    'new',
    NULL,
    NOW() - INTERVAL '1 day 6 hours'
),
(
    'VLC-2026-W33L',
    'Tanvi Patel',
    '2029',
    ARRAY['web_dev', 'pr'],
    'I bridge the gap between design engineering and communications. I write technical blogs, manage documentation, and build clean React dashboards.',
    'shortlisted',
    'Great communication and frontend skills. Good fit for cross-functional initiatives.',
    NOW() - INTERVAL '18 hours'
),
(
    'VLC-2026-Z77Q',
    'Aarav Sharma',
    '2029',
    ARRAY['web_dev'],
    'Resubmitting because I wanted to emphasize my recent backend project and CI/CD pipelines which were not included in my first submission.',
    'new',
    'Duplicate submission flagged — check earlier entry VLC-2026-F91A.',
    NOW() - INTERVAL '4 hours'
),
(
    'VLC-2026-P09N',
    'Devika Nair',
    '2030',
    ARRAY['dsa', 'web_dev'],
    'Looking forward to contributing to open-source software, participating in overnight hackathons, and collaborating with seniors on real-world engineering challenges.',
    'new',
    NULL,
    NOW() - INTERVAL '2 hours 15 minutes'
),
(
    'VLC-2026-E55T',
    'Siddharth Roy',
    '2030',
    ARRAY['pr'],
    'Interested in event management and organizing workshops. Excited to learn how Vulcan hosts large-scale tech gatherings.',
    'rejected',
    'Low detail on motivation statement; encouraged to re-apply for volunteer crew.',
    NOW() - INTERVAL '6 days 12 hours'
),
(
    'VLC-2026-Y88U',
    'Meera Nambiar',
    '2029',
    ARRAY['web_dev', 'dsa', 'pr'],
    'Full-stack developer with experience in organizing college tech fests. Eager to take on cross-domain responsibilities and mentor junior peers.',
    'accepted',
    'Exceptional polymath profile. Accepted into Core leadership pipeline.',
    NOW() - INTERVAL '4 days 2 hours'
);

