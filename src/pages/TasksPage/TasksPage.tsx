import React, { useEffect, useMemo } from 'react';
import { ProjectSkyline } from './ProjectSkyline';
import { useSearchParams } from 'react-router-dom';
import {
  fetchTasks,
  selectTasks,
  selectTasksStatus,
} from '../../store/slices/tasksSlice';
import { calculateWeeklyFinancials } from '../../utils/metrics';
import {
  calculateTaskSummaryStats,
  filterTasks,
  getTaskExpenses,
  getUniqueDesigners,
  getUniqueProjects,
  hasActiveTaskFilters,
  MAX_WEEKS,
  MIN_WEEKS,
  parseTaskFiltersFromSearchParams,
  serializeTaskFiltersToSearchParams,
  TaskFilterState,
  TaskStatusFilter,
  UNASSIGNED_DESIGNER_VALUE,
} from '../../utils/taskFilters';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import TaskStatusPieChart from './TaskStatusPieChart';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper as MuiPaper,
  Select,
  SelectChangeEvent,
  styled,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { darkThemeColors, lightThemeColors } from '../../colorsConst';
import { selectTheme } from '../../store/slices/themeSlice';
import { ITask } from '../../types';

const Paper = styled(MuiPaper)(({ theme }) => ({
  padding: theme.spacing(2),
  marginBottom: theme.spacing(2),
  flex: 1,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  '&.dark': {
    color: darkThemeColors.text,
    backgroundColor: darkThemeColors.backgroundSecondary,
    borderColor: darkThemeColors.secondary,
  },
  '&.light': {
    color: lightThemeColors.text,
    backgroundColor: lightThemeColors.cardBackground,
    borderColor: lightThemeColors.secondary,
  },
}));

function getStatusChipColor(
  status: ITask['status']
): 'success' | 'warning' | 'info' {
  switch (status) {
    case 'Done':
      return 'success';
    case 'In Progress':
      return 'warning';
    case 'New':
    default:
      return 'info';
  }
}

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString()}`;
}

function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toISOString().slice(0, 10);
}

const TasksPage: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const theme = useAppSelector(selectTheme);
  const tasks = useAppSelector(selectTasks);
  const status = useAppSelector(selectTasksStatus);
  const isMobile = useMediaQuery('(max-width:768px)');

  const themeColors = theme === 'dark' ? darkThemeColors : lightThemeColors;

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const filters = useMemo(
    () => parseTaskFiltersFromSearchParams(searchParams),
    [searchParams]
  );

  const updateFilters = (patch: Partial<TaskFilterState>) => {
    const nextFilters = { ...filters, ...patch };
    setSearchParams(serializeTaskFiltersToSearchParams(nextFilters), {
      replace: true,
    });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const projects = useMemo(() => getUniqueProjects(tasks), [tasks]);
  const { designers, hasUnassigned } = useMemo(
    () => getUniqueDesigners(tasks),
    [tasks]
  );

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters]
  );

  const skylineTasks = useMemo(
    () => filters.project === 'All' ? filteredTasks : filterTasks(tasks, { ...filters, project: 'All' }),
    [tasks, filters, filteredTasks]
  );

  const weeklyData = useMemo(
    () =>
      calculateWeeklyFinancials(
        filteredTasks,
        filters.weeks,
        (isoWeek) => `${t('Week')} ${isoWeek}`
      ),
    [filteredTasks, filters.weeks, t]
  );

  const summaryStats = useMemo(
    () => calculateTaskSummaryStats(filteredTasks),
    [filteredTasks]
  );

  const hasActiveFilters = useMemo(
    () => hasActiveTaskFilters(filters),
    [filters]
  );

  const inputSx = {
    '& input': {
      color: themeColors.text,
    },
    '& .MuiInputLabel-root': {
      color: themeColors.textSecondary,
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: themeColors.text,
    },
    '& .MuiSelect-select': {
      color: themeColors.text,
    },
    '& .MuiSvgIcon-root': {
      color: themeColors.textSecondary,
    },
    '& .MuiOutlinedInput-root': {
      '& fieldset': {
        borderColor: themeColors.border,
      },
      '&:hover fieldset': {
        borderColor: themeColors.borderHover,
      },
      '&.Mui-focused fieldset': {
        borderColor: themeColors.borderFocused,
      },
    },
  };

  const menuProps = {
    PaperProps: {
      sx: {
        backgroundColor: themeColors.backgroundSecondary,
        color: themeColors.text,
      },
    },
  };

  if (status === 'loading') {
    return (
      <Box maxWidth={1200} sx={{ margin: 'auto', px: 2, py: 4 }}>
        <Typography>{t('Loading')}</Typography>
      </Box>
    );
  }

  if (status === 'failed') {
    return (
      <Box maxWidth={1200} sx={{ margin: 'auto', px: 2, py: 4 }}>
        <Typography color="error">{t('Error')}</Typography>
      </Box>
    );
  }

  return (
    <Box maxWidth={1200} sx={{ margin: 'auto', px: { xs: 2, md: 3 }, pb: 5 }}>
      <Typography variant="h5" gutterBottom mt={4}>
        {t('Task analytics')}
      </Typography>

      <ProjectSkyline tasks={skylineTasks} project={filters.project}
        change={project => updateFilters({ project })} />

      {/* Accessible Filter Bar */}
      <Paper className={theme} elevation={2} sx={{ mb: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: '120px 150px 1fr 1fr 1.2fr auto',
            },
            gap: 2,
            alignItems: 'center',
          }}
        >
          <TextField
            id="tasks-weeks-input"
            label={t('Number of Weeks')}
            type="number"
            size="small"
            value={filters.weeks}
            onChange={(e) => {
              const parsed = Number.parseInt(e.target.value, 10);
              if (Number.isFinite(parsed)) {
                updateFilters({
                  weeks: Math.max(MIN_WEEKS, Math.min(MAX_WEEKS, parsed)),
                });
              }
            }}
            inputProps={{
              min: MIN_WEEKS,
              max: MAX_WEEKS,
              'aria-label': t('Number of Weeks'),
            }}
            sx={inputSx}
          />

          <FormControl size="small" sx={inputSx}>
            <InputLabel id="tasks-status-filter-label">
              {t('Status Filter')}
            </InputLabel>
            <Select
              labelId="tasks-status-filter-label"
              id="tasks-status-filter"
              value={filters.status}
              label={t('Status Filter')}
              onChange={(e: SelectChangeEvent<string>) =>
                updateFilters({ status: e.target.value as TaskStatusFilter })
              }
              MenuProps={menuProps}
            >
              <MenuItem value="All">{t('All')}</MenuItem>
              <MenuItem value="Done">{t('Done')}</MenuItem>
              <MenuItem value="In Progress">{t('In Progress')}</MenuItem>
              <MenuItem value="New">{t('New')}</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={inputSx}>
            <InputLabel id="tasks-project-filter-label">
              {t('Project')}
            </InputLabel>
            <Select
              labelId="tasks-project-filter-label"
              id="tasks-project-filter"
              value={filters.project}
              label={t('Project')}
              onChange={(e: SelectChangeEvent<string>) =>
                updateFilters({ project: e.target.value })
              }
              MenuProps={menuProps}
            >
              <MenuItem value="All">{t('All')}</MenuItem>
              {projects.map((project) => (
                <MenuItem key={project} value={project}>
                  {project}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={inputSx}>
            <InputLabel id="tasks-designer-filter-label">
              {t('Designer')}
            </InputLabel>
            <Select
              labelId="tasks-designer-filter-label"
              id="tasks-designer-filter"
              value={filters.designer}
              label={t('Designer')}
              onChange={(e: SelectChangeEvent<string>) =>
                updateFilters({ designer: e.target.value })
              }
              MenuProps={menuProps}
            >
              <MenuItem value="All">{t('All')}</MenuItem>
              {designers.map((designer) => (
                <MenuItem key={designer} value={designer}>
                  {designer}
                </MenuItem>
              ))}
              {hasUnassigned && (
                <MenuItem value={UNASSIGNED_DESIGNER_VALUE}>
                  {t('Unassigned')}
                </MenuItem>
              )}
            </Select>
          </FormControl>

          <TextField
            id="tasks-search-input"
            label={t('Search tasks')}
            placeholder={t('Search placeholder')}
            size="small"
            value={filters.search}
            onChange={(e) => updateFilters({ search: e.target.value })}
            inputProps={{ 'aria-label': t('Search tasks') }}
            sx={inputSx}
          />

          <Button
            variant="outlined"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters}
            sx={{
              height: 40,
              whiteSpace: 'nowrap',
              color: themeColors.text,
              borderColor: themeColors.border,
              '&:hover': {
                borderColor: themeColors.borderHover,
              },
              '&.Mui-disabled': {
                color: themeColors.textSecondary,
                borderColor: themeColors.secondary,
                opacity: 0.6,
              },
            }}
          >
            {t('Reset filters')}
          </Button>
        </Box>
      </Paper>

      {/* Summary KPI Row */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)',
          },
          gap: 2,
          mb: 3,
        }}
      >
        {[
          { label: t('Matching tasks'), value: String(summaryStats.totalTasks) },
          {
            label: t('Total Revenue'),
            value: formatCurrency(summaryStats.totalRevenue),
          },
          {
            label: t('Total Expenses'),
            value: formatCurrency(summaryStats.totalExpenses),
          },
          {
            label: t('Total Profit'),
            value: formatCurrency(summaryStats.totalProfit),
          },
        ].map((kpi) => (
          <Paper key={kpi.label} className={theme} elevation={2} sx={{ mb: 0 }}>
            <Typography
              variant="body2"
              sx={{ color: themeColors.textSecondary }}
            >
              {kpi.label}
            </Typography>
            <Typography variant="h6" fontWeight={700} mt={0.5}>
              {kpi.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Empty State or Consistent Charts + Task List */}
      {filteredTasks.length === 0 ? (
        <Paper
          className={theme}
          elevation={2}
          sx={{ textAlign: 'center', py: 6, px: 3 }}
        >
          <Typography variant="h6" gutterBottom>
            {t('No tasks match filters')}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: themeColors.textSecondary, mb: 3 }}
          >
            {t('No tasks match filters hint')}
          </Typography>
          {hasActiveFilters && (
            <Button variant="contained" onClick={handleResetFilters}>
              {t('Reset filters')}
            </Button>
          )}
        </Paper>
      ) : (
        <>
          <Box
            display="flex"
            flexDirection={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            gap={3}
            mb={3}
          >
            <Paper className={theme} elevation={3} sx={{ mb: 0 }}>
              <Typography variant="h6" gutterBottom>
                {t('Table of Revenue/Expenses')}
              </Typography>
              <ResponsiveContainer width="100%" height={340}>
                <BarChart
                  data={weeklyData}
                  margin={{ top: 16, right: 16, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="week"
                    tick={{ fill: themeColors.textSecondary, fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 'auto']}
                    tick={{ fill: themeColors.textSecondary, fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="revenue"
                    fill={themeColors.tableRevenue}
                    name={t('Revenue')}
                  />
                  <Bar
                    dataKey="expenses"
                    fill={themeColors.tableExpenses}
                    name={t('Expenses')}
                  />
                  <Bar
                    dataKey="profit"
                    fill={themeColors.tableProfit}
                    name={t('Profit')}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Paper>

            <Paper className={theme} elevation={3} sx={{ mb: 0 }}>
              <TaskStatusPieChart tasks={filteredTasks} />
            </Paper>
          </Box>

          {/* Filtered Tasks List */}
          <Paper className={theme} elevation={2}>
            <Typography variant="h6" gutterBottom>
              {t('Filtered Tasks')} ({filteredTasks.length})
            </Typography>

            {isMobile ? (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {filteredTasks.map((task) => {
                  const expenses = getTaskExpenses(task);
                  const profit = task.received_from_client - expenses;
                  return (
                    <Card
                      key={task.id}
                      variant="outlined"
                      sx={{
                        backgroundColor: themeColors.primary,
                        color: themeColors.text,
                        borderColor: themeColors.border,
                      }}
                    >
                      <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                        <Box
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                          gap={1}
                          mb={1}
                        >
                          <Typography variant="subtitle2" fontWeight={700}>
                            #{task.id} · {task.project}
                          </Typography>
                          <Chip
                            size="small"
                            label={t(task.status)}
                            color={getStatusChipColor(task.status)}
                          />
                        </Box>
                        <Typography variant="body2" mb={1}>
                          {task.summary}
                        </Typography>
                        <Typography
                          variant="caption"
                          display="block"
                          sx={{ color: themeColors.textSecondary, mb: 1 }}
                        >
                          {t('Designer')}:{' '}
                          {task.designer ?? t('Unassigned')} · {t('Created')}:{' '}
                          {formatShortDate(task.date_created)}
                        </Typography>
                        <Box
                          display="flex"
                          justifyContent="space-between"
                          flexWrap="wrap"
                          gap={1}
                        >
                          <Typography variant="caption">
                            {t('Revenue')}:{' '}
                            {formatCurrency(task.received_from_client)}
                          </Typography>
                          <Typography variant="caption">
                            {t('Expenses')}: {formatCurrency(expenses)}
                          </Typography>
                          <Typography variant="caption" fontWeight={700}>
                            {t('Profit')}: {formatCurrency(profit)}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            ) : (
              <TableContainer>
                <Table size="small" aria-label={t('Filtered Tasks')}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: themeColors.text }}>ID</TableCell>
                      <TableCell sx={{ color: themeColors.text }}>
                        {t('Task')}
                      </TableCell>
                      <TableCell sx={{ color: themeColors.text }}>
                        {t('Project')}
                      </TableCell>
                      <TableCell sx={{ color: themeColors.text }}>
                        {t('Designer')}
                      </TableCell>
                      <TableCell sx={{ color: themeColors.text }}>
                        {t('Status')}
                      </TableCell>
                      <TableCell align="right" sx={{ color: themeColors.text }}>
                        {t('Revenue')}
                      </TableCell>
                      <TableCell align="right" sx={{ color: themeColors.text }}>
                        {t('Expenses')}
                      </TableCell>
                      <TableCell align="right" sx={{ color: themeColors.text }}>
                        {t('Profit')}
                      </TableCell>
                      <TableCell sx={{ color: themeColors.text }}>
                        {t('Created')}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredTasks.map((task) => {
                      const expenses = getTaskExpenses(task);
                      const profit = task.received_from_client - expenses;
                      return (
                        <TableRow key={task.id}>
                          <TableCell sx={{ color: themeColors.text }}>
                            #{task.id}
                          </TableCell>
                          <TableCell sx={{ color: themeColors.text }}>
                            {task.summary}
                          </TableCell>
                          <TableCell sx={{ color: themeColors.text }}>
                            {task.project}
                          </TableCell>
                          <TableCell sx={{ color: themeColors.text }}>
                            {task.designer ?? t('Unassigned')}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={t(task.status)}
                              color={getStatusChipColor(task.status)}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ color: themeColors.text }}>
                            {formatCurrency(task.received_from_client)}
                          </TableCell>
                          <TableCell align="right" sx={{ color: themeColors.text }}>
                            {formatCurrency(expenses)}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{ color: themeColors.text, fontWeight: 600 }}
                          >
                            {formatCurrency(profit)}
                          </TableCell>
                          <TableCell sx={{ color: themeColors.textSecondary }}>
                            {formatShortDate(task.date_created)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </>
      )}
    </Box>
  );
};

export default TasksPage;
