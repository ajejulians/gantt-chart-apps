import UploadCSV from './components/UploadCSV'
import { useTaskStore } from './store/taskStore'
import './index.css'

function App() {
  const { tasks, setTasks } = useTaskStore()

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <header className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Smart PM Rebuild</h1>
      </header>
      
      {tasks.length === 0 ? (
        <UploadCSV onUploadSuccess={setTasks} />
      ) : (
        <div className="p-4 bg-white rounded shadow">
          <p>Loaded {tasks.length} tasks successfully. Gantt Chart will be rendered here.</p>
          <button onClick={() => setTasks([])} className="mt-4 px-4 py-2 bg-red-500 text-white rounded">Reset</button>
        </div>
      )}
    </div>
  )
}

export default App
