import { useTranslation } from 'react-i18next';
import type { ITask } from '../../types';
import { calculateTaskSummaryStats } from '../../utils/taskFilters';
import './skyline.css';

interface Props {
  tasks: ITask[];
  project: string;
  change: (name: string) => void;
}
export function ProjectSkyline({ tasks, project, change }: Props) {
  const { i18n, t } = useTranslation();
  const ru = i18n.language.startsWith('ru');
  const groups = new Map<string, ITask[]>();
  for (const task of tasks) {
    const group = groups.get(task.project) ?? [];
    group.push(task);
    groups.set(task.project, group);
  }
  const towers = Array.from(groups, ([name, items]) => ({name, ...calculateTaskSummaryStats(items)}))
    .sort((a,b) => b.totalRevenue-a.totalRevenue);
  const scale = 145 / towers.reduce((top,p) => Math.max(top,p.totalRevenue,p.totalExpenses),1);
  if (!towers.length) return null;
  return <div className="skyline">
    <div className="sky-header">
      <strong>{ru ? 'Город проектов' : 'Project skyline'}</strong>
      <span>{ru ? 'Высота по выручке · светлые окна показывают прибыль' :
        'Height by revenue · lit windows show profit'}</span>
      <button onClick={() => change('All')} aria-pressed={project === 'All'}>
        {ru ? 'Все проекты' : 'All projects'}
      </button>
    </div>
    <div className="sky-scroll">
      {towers.map(({name, totalTasks, totalRevenue, totalProfit, totalExpenses}, i) => {
        const height = Math.max(4, totalRevenue*scale);
        const costs = Math.max(0, totalExpenses*scale);
        const loss = totalProfit < 0;
        const info = [name, t('Revenue')+' $'+totalRevenue.toLocaleString(),
          t('Expenses')+' $'+totalExpenses.toLocaleString(), t('Profit')+' $'+totalProfit.toLocaleString()].join(' · ');
        return <button key={name} className="sky-project" aria-pressed={project === name}
          title={info} aria-label={info} onClick={() => change(project === name ? 'All' : name)}>
          <span className="sky-amount" style={{ top: 159-Math.max(height,costs) }}>
            ${totalRevenue.toLocaleString()}
          </span>
          <span className="tower" style={{height, animationDelay: Math.min(420,i*55)+'ms'}}>
            <span className="tower-cost" style={{height:Math.min(costs,height)}} />
            {loss && <span className="tower-loss" style={{height:costs-height > 0 ? costs-height : 2}} />}
          </span>
          <span className="sky-name">{name}</span>
          <small>{ru ? 'Задач' : 'Tasks'} {totalTasks} · {t('Profit')} ${totalProfit.toLocaleString()}</small>
        </button>
      })}
    </div>
  </div>;
}
