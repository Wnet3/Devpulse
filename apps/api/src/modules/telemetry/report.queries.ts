// The questions we ask of the usage data. Read-only: a test checks that nothing here can change a row.
// $1 is the number of days to look back (0 = since the beginning).
export type ReportQuery = { title: string; sql: string }

const since = (column: string) => `($1::int = 0 or ${column} >= now() - make_interval(days => $1::int))`

export const reportQueries: ReportQuery[] = [
  {
    title: 'Totals',
    sql: `select
            (select count(*) from private.visitors where ${since('first_seen')}) as new_visitors,
            (select coalesce(sum(sessions), 0) from private.visitors where ${since('last_seen')}) as sessions,
            (select count(*) from private.visitors where user_id is not null and ${since('last_seen')}) as signed_in_visitors,
            (select count(*) from private.events where ${since('at')}) as events`,
  },
  {
    title: 'New visitors per day',
    sql: `select first_seen::date as day, count(*) as visitors
          from private.visitors where ${since('first_seen')} group by 1 order by 1 desc limit 30`,
  },
  ...(['device', 'os', 'browser', 'language', 'country'] as const).map((column) => ({
    title: `Visitors by ${column}`,
    sql: `select coalesce(${column}, 'unknown') as ${column}, count(*) as visitors
          from private.visitors where ${since('first_seen')} group by 1 order by 2 desc limit 20`,
  })),
  {
    title: 'Where visitors come from',
    sql: `select coalesce(referrer, 'direct') as referrer, count(*) as visitors
          from private.visitors where ${since('first_seen')} group by 1 order by 2 desc limit 20`,
  },
  {
    title: 'Sign-in panel',
    sql: `select props->>'action' as action, count(distinct visitor_id) as visitors, count(*) as times
          from private.events where name = 'signin_panel' and ${since('at')} group by 1 order by 2 desc`,
  },
  {
    title: 'Join form funnel (visitors who reached each step)',
    sql: `select props->>'step' as step, count(distinct visitor_id) as visitors
          from private.events where name = 'join_step' and ${since('at')} group by 1 order by 2 desc`,
  },
  {
    title: 'Searches',
    sql: `select count(*) as searches,
                 count(*) filter (where (props->>'empty')::boolean) as empty,
                 count(*) filter (where (props->>'ranked')::boolean) as by_members
          from private.events where name = 'search' and ${since('at')}`,
  },
  {
    title: 'Searches without result (what people look for and we do not have)',
    sql: `select props->'filters' as filters, count(*) as times
          from private.events where name = 'search' and (props->>'empty')::boolean and ${since('at')}
          group by 1 order by 2 desc limit 20`,
  },
  {
    title: 'Loading time per page, in ms (p50 / p95)',
    sql: `select props->>'path' as path, count(*) as samples,
                 round(percentile_cont(0.5) within group (order by (props->>'navigationMs')::numeric)) as load_p50,
                 round(percentile_cont(0.95) within group (order by (props->>'navigationMs')::numeric)) as load_p95,
                 round(percentile_cont(0.5) within group (order by (props->>'lcpMs')::numeric)) as lcp_p50,
                 round(percentile_cont(0.95) within group (order by (props->>'lcpMs')::numeric)) as lcp_p95
          from private.events where name = 'perf' and ${since('at')} group by 1 order by 2 desc limit 20`,
  },
  {
    title: 'Errors in the browser',
    sql: `select props->>'message' as message, props->>'path' as path, count(*) as times, count(distinct visitor_id) as visitors
          from private.events where name = 'error' and ${since('at')} group by 1, 2 order by 3 desc limit 20`,
  },
  {
    title: 'Pages viewed',
    sql: `select props->>'path' as path, count(*) as views, count(distinct visitor_id) as visitors
          from private.events where name = 'page_view' and ${since('at')} group by 1 order by 2 desc limit 20`,
  },
  {
    title: 'Contacts per day',
    sql: `select at::date as day, count(*) as clicks, count(*) filter (where (props->>'repeat')::boolean) as repeats,
                 count(distinct user_id) as people
          from private.events where name = 'contact_click' and ${since('at')} group by 1 order by 1 desc limit 30`,
  },
  {
    title: 'Contact limit reached',
    sql: `select at::date as day, count(*) as refused, count(distinct user_id) as people
          from private.events where name = 'contact_limit' and ${since('at')} group by 1 order by 1 desc limit 30`,
  },
  {
    title: 'Profiles saved',
    sql: `select case when (props->>'joined')::boolean then 'joined' else 'updated' end as kind, count(*) as times
          from private.events where name = 'profile_saved' and ${since('at')} group by 1`,
  },
  {
    title: 'GitHub errors',
    sql: `select props->>'kind' as kind, count(*) as times
          from private.events where name = 'github_error' and ${since('at')} group by 1 order by 2 desc`,
  },
  // People who did not sign in (private.anonymous_visits and private.anonymous_events)
  {
    title: 'Anonymous visits',
    sql: `select count(*) as visits,
                 count(*) filter (where exists (select 1 from private.anonymous_events e where e.visit_id = v.visit_id and e.name = 'signin_panel')) as opened_sign_in
          from private.anonymous_visits v where ${since('started_at')}`,
  },
  ...(['device', 'os', 'browser', 'language', 'country'] as const).map((column) => ({
    title: `Anonymous visits by ${column}`,
    sql: `select coalesce(${column}, 'unknown') as ${column}, count(*) as visits
          from private.anonymous_visits where ${since('started_at')} group by 1 order by 2 desc limit 20`,
  })),
  {
    title: 'Anonymous: where visits come from',
    sql: `select coalesce(referrer, 'direct') as referrer, count(*) as visits
          from private.anonymous_visits where ${since('started_at')} group by 1 order by 2 desc limit 20`,
  },
  {
    title: 'Anonymous: pages, time spent (seconds, median) and visits',
    sql: `select p.path, p.visits, round(t.median) as median_seconds
          from (select props->>'path' as path, count(distinct visit_id) as visits
                from private.anonymous_events where name = 'page_view' and ${since('at')} group by 1) p
          left join (select props->>'path' as path, percentile_cont(0.5) within group (order by (props->>'seconds')::numeric) as median
                     from private.anonymous_events where name = 'page_time' and ${since('at')} group by 1) t using (path)
          order by p.visits desc limit 20`,
  },
  {
    title: 'Anonymous: how far pages are read (visits that reached each depth)',
    sql: `select props->>'path' as path, props->>'depth' as depth, count(distinct visit_id) as visits
          from private.anonymous_events where name = 'scroll' and ${since('at')} group by 1, 2 order by 1, 2::int`,
  },
  {
    title: 'Anonymous: what is pressed',
    sql: `select props->>'target' as target, count(*) as presses, count(distinct visit_id) as visits
          from private.anonymous_events where name = 'interaction' and ${since('at')} group by 1 order by 2 desc limit 30`,
  },
  {
    title: 'Anonymous: the last page of a visit (where people leave)',
    sql: `select path, count(*) as visits from (
            select distinct on (visit_id) props->>'path' as path
            from private.anonymous_events where name = 'page_view' and ${since('at')} order by visit_id, at desc, id desc
          ) final_pages group by 1 order by 2 desc limit 20`,
  },
  {
    title: 'Anonymous: errors in the browser',
    sql: `select props->>'message' as message, props->>'path' as path, count(*) as times, count(distinct visit_id) as visits
          from private.anonymous_events where name = 'error' and ${since('at')} group by 1, 2 order by 3 desc limit 20`,
  },
]
