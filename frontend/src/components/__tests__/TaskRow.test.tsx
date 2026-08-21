import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TaskRow } from '../TaskRow';
import { useTaskStore } from '../../store/taskStore';

// Mock the store
vi.mock('../../store/taskStore', () => ({
  useTaskStore: vi.fn(),
}));

const mockUpdateTask = vi.fn();
const mockToggleSelect = vi.fn();
const mockClearSelection = vi.fn();

const mockTask = {
  id: 't1',
  name: 'Test Task',
  startDate: '2023-10-01',
  endDate: '2023-10-05',
  color: '#3b82f6',
};

const mockStore = (state: any) => {
  (useTaskStore as any).mockImplementation((selector: any) => {
    return selector({
      tasks: [mockTask],
      selectedTaskIds: state.selectedTaskIds || [],
      updateTask: mockUpdateTask,
      toggleSelect: mockToggleSelect,
      clearSelection: mockClearSelection,
    });
  });
  
  (useTaskStore as any).getState = () => ({
    tasks: [mockTask],
  });
};

describe('TaskRow Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStore({});
  });

  it('renders task bar at correct position and width', () => {
    // 2023-09-29 is 2 days before 2023-10-01
    const startDate = new Date('2023-09-29');
    const dayWidth = 40;
    
    render(
      <TaskRow 
        task={mockTask} 
        startDate={startDate} 
        dayWidth={dayWidth} 
      />
    );

    // Find the task bar div (not the label)
    const taskBar = screen.getByTitle('Test Task (2023-10-01 to 2023-10-05)');
    expect(taskBar).toBeInTheDocument();
    
    // Left offset = 2 days * 40 = 80px
    expect(taskBar).toHaveStyle({ left: '80px' });
    
    // Duration = 5 days (Oct 1 to Oct 5 inclusive) * 40 = 200px
    expect(taskBar).toHaveStyle({ width: '200px' });
    
    // Check color
    expect(taskBar).toHaveStyle({ backgroundColor: '#3b82f6' });
  });

  it('updates local state on mouse drag move', () => {
    const startDate = new Date('2023-09-29');
    const dayWidth = 40;
    
    render(
      <TaskRow 
        task={mockTask} 
        startDate={startDate} 
        dayWidth={dayWidth} 
      />
    );

    const taskBar = screen.getByTitle('Test Task (2023-10-01 to 2023-10-05)');
    
    // Mouse down at clientX = 100
    fireEvent.mouseDown(taskBar, { clientX: 100 });
    
    // Mouse move to clientX = 180 (delta = 80, which is 2 days at 40px/day)
    fireEvent.mouseMove(window, { clientX: 180 });
    
    // Verify local state updated visually (title updates based on localStart/localEnd)
    // Original: 2023-10-01 to 2023-10-05. Shifted +2 days -> 2023-10-03 to 2023-10-07
    expect(screen.getByTitle('Test Task (2023-10-03 to 2023-10-07)')).toBeInTheDocument();
    
    // Mouse up at 180 to trigger updateTask
    fireEvent.mouseUp(window, { clientX: 180 });
    
    // Note: the snapToWorkday logic might adjust dates. Oct 3 is Tue, Oct 7 is Sat.
    // Snap forward for start: Oct 3 -> Oct 3 (Tue)
    // Snap backward for end: Oct 7 -> Oct 6 (Fri)
    expect(mockUpdateTask).toHaveBeenCalledWith('t1', {
      startDate: '2023-10-03',
      endDate: '2023-10-06'
    });
  });

  it('updates local state on left resize', () => {
    const startDate = new Date('2023-09-29');
    const dayWidth = 40;
    
    render(
      <TaskRow 
        task={mockTask} 
        startDate={startDate} 
        dayWidth={dayWidth} 
      />
    );

    const leftHandle = document.querySelector('.cursor-ew-resize');
    expect(leftHandle).toBeInTheDocument();
    
    // Start resize at clientX = 100
    if (leftHandle) {
        fireEvent.mouseDown(leftHandle, { clientX: 100 });
    }
    
    // Move to 140 (delta 40 = 1 day)
    fireEvent.mouseMove(window, { clientX: 140 });
    
    // Start date shifted +1 day to 2023-10-02
    expect(screen.getByTitle('Test Task (2023-10-02 to 2023-10-05)')).toBeInTheDocument();
    
    fireEvent.mouseUp(window, { clientX: 140 });
    
    // Snap to workday: Oct 2 is Mon. 
    expect(mockUpdateTask).toHaveBeenCalledWith('t1', {
      startDate: '2023-10-02',
      endDate: '2023-10-05'
    });
  });
});