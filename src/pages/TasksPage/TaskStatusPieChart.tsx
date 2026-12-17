import React from 'react';
import { ITask } from '../../types';
import { useTranslation } from 'react-i18next';
import { NameType } from 'recharts/types/component/DefaultTooltipContent';
import { Box, Typography } from '@mui/material';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { calculateStatusCounts } from '../../utils/metrics';
import { darkThemeColors, lightThemeColors } from '../../colorsConst';
import { selectTheme } from '../../store/slices/themeSlice';
import { useAppSelector } from '../../hooks/hooks';

interface TaskStatusPieChartProps {
  tasks: ITask[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const TaskStatusPieChart: React.FC<TaskStatusPieChartProps> = ({ tasks }) => {
  const { t, i18n } = useTranslation();
  const theme = useAppSelector(selectTheme);
  const themeColors = theme === 'dark' ? darkThemeColors : lightThemeColors;

  const data = calculateStatusCounts(tasks);

  const localizeStatus = (status: NameType) => {
    return t(`${status}`, { lng: i18n.language });
  };

  return (
    <Box sx={{ padding: { xs: 1, sm: 2 }, marginBottom: 1 }}>
      <Typography variant="h6" gutterBottom>
        {t('Percentage of Task Statuses')}
      </Typography>
      <ResponsiveContainer width="100%" height={340}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="status"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label
          >
            {data.map((_entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [value, localizeStatus(name)]}
            contentStyle={{
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
              color: themeColors.text,
            }}
          />
          <Legend formatter={(value) => t(String(value))} />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default TaskStatusPieChart;
