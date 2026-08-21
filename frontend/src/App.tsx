import UploadCSV from './components/UploadCSV'
import { GanttChart } from './components/GanttChart'
import { useTaskStore } from './store/taskStore'
import { exportToCsv } from './utils/exportCsv'
import { exportToPng } from './utils/exportPng'
import { useRef } from 'react'
import './index.css'

function App() {
  const { tasks, setTasks } = useTaskStore()
  const ganttRef = useRef<HTMLDivElement>(null)

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <header className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Smart PM Rebuild</h1>
        {tasks.length > 0 && (
          <div className="flex gap-2">
            <button onClick={() => exportToPng(ganttRef.current!)} className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded text-sm font-medium transition-colors">
              Export PNG
            </button>
            <button onClick={() => exportToCsv(tasks)} className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm font-medium transition-colors">
              Export CSV
            </button>
            <button onClick={() => setTasks([])} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded text-sm font-medium transition-colors">
              Reset Data
            </button>
          </div>
        )}
      </header>
      
      {tasks.length === 0 ? (
        <UploadCSV onUploadSuccess={setTasks} />
      ) : (
        <GanttChart ref={ganttRef} />
      )}
    </div>
  )
}

export default App
