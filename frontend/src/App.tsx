import UploadCSV from './components/UploadCSV'
import { GanttChart } from './components/GanttChart'
import { useTaskStore } from './store/taskStore'
import './index.css'

function App() {
  const { tasks, setTasks } = useTaskStore()

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <header className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Smart PM Rebuild</h1>
        {tasks.length > 0 && (
          <button onClick={() => setTasks([])} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded text-sm font-medium transition-colors">
            Reset Data
          </button>
        )}
      </header>
      
      {tasks.length === 0 ? (
        <UploadCSV onUploadSuccess={setTasks} />
      ) : (
        <GanttChart />
      )}
    </div>
  )
}

export default App
