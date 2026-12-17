import { ITask } from '../../types';
import { useTranslation } from 'react-i18next';
import { NameType } from 'recharts/types/component/DefaultTooltipContent';
import { Box, Typography } from '@mui/material'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'
import { calculateStatusCounts, filterTasksInWindow } from '../../utils/metrics';

interface TaskStatusPieChartProps {
  weeks: number;
  tasks: ITask[];
}

const TaskStatusPieChart: React.FC<TaskStatusPieChartProps> = ({ weeks, tasks }) => {
  const { t } = useTranslation();

  const filteredTasks = filterTasksInWindow(tasks, weeks);
  const data = calculateStatusCounts(filteredTasks);

  const language = localStorage.getItem('language') || 'en';

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const localizeStatus = (status: NameType) => {
    return t(`${status}`, { lng: language });
  };

  return (
    <Box sx={{ padding: 2, marginBottom: 2 }}>
      <Typography variant="h5" gutterBottom>
        {t('Percentage of Task Statuses')}
      </Typography>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="status"
            cx="50%"
            cy="50%"
            outerRadius={80}
            label
          >
            {data.map((_entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value, name) => [value, localizeStatus(name)]} />
          <Legend formatter={(value) => t(value)} />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default TaskStatusPieChart;

