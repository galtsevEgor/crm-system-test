import { IComment, IDesigner, IDesignIssue, IProject, ITask } from '../types';

function makeAvatar(initials: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="${bg}"/><text x="40" y="47" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#ffffff">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function daysAgo(days: number, hoursOffset = 0): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(date.getUTCHours() - hoursOffset);
  return date.toISOString();
}

function hoursBetween(startDaysAgo: number, durationHours: number): {
  created: string;
  started: string;
  finished: string;
} {
  const finishedDate = new Date();
  finishedDate.setUTCDate(finishedDate.getUTCDate() - startDaysAgo);
  const startedDate = new Date(finishedDate.getTime() - durationHours * 60 * 60 * 1000);
  const createdDate = new Date(startedDate.getTime() - 2 * 60 * 60 * 1000);
  return {
    created: createdDate.toISOString(),
    started: startedDate.toISOString(),
    finished: finishedDate.toISOString(),
  };
}

export const MOCK_PROJECTS: IProject[] = [
  { id: 1, name: 'CRM Portal Refresh', key: 'CRM' },
  { id: 2, name: 'ERP Warehouse Suite', key: 'ERP' },
  { id: 3, name: 'Ops Dispatch Hub', key: 'OPS' },
  { id: 4, name: 'Web Storefront UI', key: 'WEB' },
  { id: 5, name: 'Mobile Client App', key: 'MOB' },
  { id: 6, name: 'Analytics BI Kit', key: 'BIO' },
];

interface DesignerSeed {
  id: number;
  username: string;
  initials: string;
  color: string;
  doneHours: number[];
  inProgressCount: number;
}

const DESIGNER_SEEDS: DesignerSeed[] = [
  { id: 1, username: 'anna_k', initials: 'AK', color: '#194C3F', doneHours: [3.2, 4.0, 3.8, 4.5, 3.6], inProgressCount: 0 },
  { id: 2, username: 'dmitry_s', initials: 'DS', color: '#245B7A', doneHours: [5.5, 6.2, 4.8, 5.1], inProgressCount: 1 },
  { id: 3, username: 'elena_v', initials: 'EV', color: '#7A3E48', doneHours: [2.8, 3.1, 3.4, 2.9, 3.0, 3.5], inProgressCount: 0 },
  { id: 4, username: 'ivan_m', initials: 'IM', color: '#3F51B5', doneHours: [6.0, 7.5, 6.8], inProgressCount: 2 },
  { id: 5, username: 'olga_n', initials: 'ON', color: '#00796B', doneHours: [4.2, 4.9, 4.4, 5.0], inProgressCount: 1 },
  { id: 6, username: 'pavel_t', initials: 'PT', color: '#5D4037', doneHours: [7.0, 8.2, 7.4], inProgressCount: 0 },
  { id: 7, username: 'sofia_r', initials: 'SR', color: '#8E24AA', doneHours: [3.7, 4.1, 3.9, 4.3, 4.0], inProgressCount: 1 },
  { id: 8, username: 'maxim_l', initials: 'ML', color: '#2E7D32', doneHours: [5.0, 5.4, 5.8, 4.9], inProgressCount: 2 },
  { id: 9, username: 'nina_b', initials: 'NB', color: '#C62828', doneHours: [4.6, 5.2, 4.8], inProgressCount: 0 },
  { id: 10, username: 'artem_d', initials: 'AD', color: '#1565C0', doneHours: [6.4, 5.9, 6.1, 6.7], inProgressCount: 1 },
  { id: 11, username: 'kate_p', initials: 'KP', color: '#6A1B9A', doneHours: [3.9, 4.5, 4.1], inProgressCount: 0 },
  { id: 12, username: 'roman_z', initials: 'RZ', color: '#455A64', doneHours: [7.8, 8.1, 7.2], inProgressCount: 2 },
  { id: 13, username: 'vera_g', initials: 'VG', color: '#AD1457', doneHours: [4.0, 4.3, 3.8, 4.2], inProgressCount: 1 },
  { id: 14, username: 'timur_k', initials: 'TK', color: '#00838F', doneHours: [5.6, 6.0, 5.2], inProgressCount: 0 },
  { id: 15, username: 'maria_f', initials: 'MF', color: '#EF6C00', doneHours: [4.4, 4.7, 4.9, 5.1], inProgressCount: 1 },
];

let nextIssueId = 100;

export const MOCK_DESIGNERS: IDesigner[] = DESIGNER_SEEDS.map((seed, index) => {
  const projectKey = MOCK_PROJECTS[index % MOCK_PROJECTS.length].key;
  const issues: IDesignIssue[] = seed.doneHours.map((hours, idx) => {
    const id = nextIssueId++;
    const times = hoursBetween((index + idx * 3) % 35 + 1, hours);
    return {
      id,
      key: `${projectKey}-${id}`,
      date_created: times.created,
      date_started_by_designer: times.started,
      date_finished_by_designer: times.finished,
      status: 'Done',
    };
  });

  for (let i = 0; i < seed.inProgressCount; i++) {
    const id = nextIssueId++;
    issues.push({
      id,
      key: `${projectKey}-${id}`,
      date_created: daysAgo((index + i) % 5, 4),
      date_started_by_designer: daysAgo((index + i) % 5, 2),
      date_finished_by_designer: null,
      status: 'In Progress',
    });
  }

  return {
    id: seed.id,
    username: seed.username,
    avatar: makeAvatar(seed.initials, seed.color),
    email: `${seed.username}@example.com`,
    issues,
  };
});

const TASK_STATUSES: ITask['status'][] = ['Done', 'Done', 'Done', 'In Progress', 'In Progress', 'New'];

export const MOCK_TASKS: ITask[] = Array.from({ length: 42 }, (_, idx) => {
  const dayOffset = Math.floor((idx * 45) / 42);
  const created = daysAgo(dayOffset, (idx % 6) + 1);
  const status = TASK_STATUSES[idx % TASK_STATUSES.length];
  const project = MOCK_PROJECTS[idx % MOCK_PROJECTS.length];
  const designer = MOCK_DESIGNERS[idx % MOCK_DESIGNERS.length];
  const received = 950 + ((idx * 175) % 1400);
  const pm = 120 + ((idx * 25) % 160);
  const am = 80 + ((idx * 15) % 110);
  const designerPay = 280 + ((idx * 45) % 380);

  return {
    id: idx + 1,
    status,
    designer: status === 'New' ? null : designer.username,
    project: project.name,
    date_created: created,
    summary: `${project.key} layout sprint #${idx + 1}`,
    received_from_client: received,
    send_to_project_manager: pm,
    send_to_account_manager: am,
    send_to_designer: designerPay,
    date_updated: daysAgo(Math.max(0, dayOffset - 1)),
    date_started_by_designer: status === 'New' ? null : created,
    date_finished_by_designer: status === 'Done' ? daysAgo(Math.max(0, dayOffset - 1)) : null,
    date_finished: status === 'Done' ? daysAgo(Math.max(0, dayOffset - 1)) : null,
  };
});

const COMMENT_MESSAGES = [
  'Updated responsive breakpoints and verified grid alignment.',
  'Uploaded revised KPI widget palette for light and dark themes.',
  'Aligned typography scale across detail cards and tables.',
  'Resolved header contrast issue on narrow tablet viewports.',
  'Prepared empty-state illustrations for onboarding flow.',
  'Exported SVG icon pack and verified crisp scaling.',
  'Adjusted chart legend spacing for Russian and English labels.',
  'Completed second review pass on filter dropdown states.',
  'Refined status badge tokens to match design system.',
  'Added mobile card layout preview for workload view.',
  'Cleaned up modal padding and keyboard focus rings.',
  'Confirmed final handoff assets with project manager.',
];

export const MOCK_COMMENTS: IComment[] = COMMENT_MESSAGES.map((message, idx) => {
  const designer = MOCK_DESIGNERS[idx % MOCK_DESIGNERS.length];
  const project = MOCK_PROJECTS[idx % MOCK_PROJECTS.length];
  return {
    id: idx + 1,
    issue: `${project.key}-${201 + idx}`,
    designer: {
      avatar: designer.avatar,
      username: designer.username,
    },
    date_created: daysAgo(Math.floor(idx / 2), (idx * 3) % 24),
    message,
  };
});
